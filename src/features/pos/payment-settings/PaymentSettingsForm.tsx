import { useEffect } from "react";
import { Button, Card, Chip, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import {
  useCustom,
  useCustomMutation,
  useGetIdentity,
  type HttpError,
} from "@refinedev/core";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import LoadingScreen from "@components/loading/LoadingScreen";
import SwitchInput from "@components/inputs/SwitchInput";
import { TextInput } from "@components/inputs/TextInput";
import { FormModeProvider } from "@contexts/FormModeContext";
import type { AuthUser } from "@lib/authStorage";
import { formatDateTimeShort } from "@utils/date";
import { BankAccountsField } from "./BankAccountsField";
import { QrisImageField } from "./QrisImageField";
import { TaxSettingsCard } from "./TaxSettingsCard";
import {
  DEFAULT_TAX,
  PAYMENT_SETTINGS_EDITOR_ROLES,
  PAYMENT_SETTINGS_URL,
  type IPaymentSettings,
  type IPaymentSettingsForm,
} from "./interfaces";

const EMPTY: IPaymentSettingsForm = {
  transferEnabled: false,
  bankAccounts: [],
  qrisEnabled: false,
  qrisImageUrl: null,
  qrisMerchantName: null,
  tax: DEFAULT_TAX,
};

function toForm(s: IPaymentSettings): IPaymentSettingsForm {
  return { ...EMPTY, ...s, bankAccounts: s.bankAccounts ?? [], tax: DEFAULT_TAX };
}

function errorMessage(error?: HttpError): string {
  if (error?.statusCode === 403) return "Hanya admin yang boleh mengubah metode pembayaran.";
  if (error?.statusCode === 404) {
    return "Pengaturan belum tersedia di server (migrasi 0014_payment_settings belum dijalankan).";
  }
  return error?.message || "Gagal menyimpan metode pembayaran. Coba lagi.";
}

/** One method card: header with the switch, body shown only when it is on. */
function MethodCard({
  icon,
  title,
  description,
  children,
}: {
  icon: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="w-full" variant="secondary">
      <Card.Header>
        <div className="flex items-center gap-2">
          <Icon icon={icon} width={20} className="text-accent" />
          <Card.Title>{title}</Card.Title>
        </div>
        <Card.Description>{description}</Card.Description>
      </Card.Header>
      <Card.Content className="p-6 pt-0">{children}</Card.Content>
    </Card>
  );
}

export function PaymentSettingsForm() {
  const { data: identity } = useGetIdentity<AuthUser>();
  const canEdit = PAYMENT_SETTINGS_EDITOR_ROLES.includes(identity?.role ?? "");

  const { result, query } = useCustom<{ data: IPaymentSettings }>({
    url: PAYMENT_SETTINGS_URL,
    method: "get",
    errorNotification: false,
  });
  const settings = result?.data?.data;

  const methods = useForm<IPaymentSettingsForm>({ defaultValues: EMPTY });
  const { control, reset, handleSubmit, setError, formState } = methods;
  const transferEnabled = useWatch({ control, name: "transferEnabled" });
  const qrisEnabled = useWatch({ control, name: "qrisEnabled" });

  useEffect(() => {
    if (settings) reset(toForm(settings));
  }, [settings, reset]);

  const { mutate, mutation } = useCustomMutation<{ data: IPaymentSettings }>();
  const isSaving = mutation.isPending;

  const onSubmit = (values: IPaymentSettingsForm) => {
    let invalid = false;
    if (values.transferEnabled && values.bankAccounts.length === 0) {
      setError("bankAccounts", { message: "Tambahkan minimal satu rekening untuk menerima transfer." });
      invalid = true;
    }
    if (values.qrisEnabled && !values.qrisImageUrl) {
      setError("qrisImageUrl", { message: "Unggah gambar QRIS untuk menerima QRIS." });
      invalid = true;
    }
    if (invalid) return;

    // tax is UI only: never sent.
    const { tax: _tax, updatedAt: _updatedAt, ...payload } = values;
    mutate(
      {
        url: PAYMENT_SETTINGS_URL,
        method: "put",
        values: payload,
        successNotification: {
          type: "success",
          message: "Metode pembayaran disimpan. Tablet POS menerima perubahan otomatis.",
        },
        errorNotification: (error) => ({ type: "error", message: errorMessage(error) }),
      },
      {
        onSuccess: (res) => {
          const saved = res.data?.data;
          // Keep the (unsaved) tax section as the user left it.
          if (saved) reset({ ...toForm(saved), tax: values.tax });
        },
      },
    );
  };

  if (query.isLoading) return <LoadingScreen />;

  if (query.isError) {
    const err = query.error as HttpError | null;
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Card variant="secondary">
          <Card.Content className="flex flex-col items-center gap-3 p-8 text-center">
            <Icon icon="mdi:alert-circle-outline" className="text-4xl text-danger" />
            <Typography type="body-sm">{errorMessage(err ?? undefined)}</Typography>
            <Button size="sm" variant="secondary" onPress={() => query.refetch()}>
              <Icon icon="mdi:refresh" width={16} />
              Coba lagi
            </Button>
          </Card.Content>
        </Card>
      </div>
    );
  }

  return (
    <FormModeProvider value={{ isShow: !canEdit }}>
      <FormProvider {...methods}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mx-auto flex max-w-4xl flex-col gap-6 p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Typography type="h4">Metode Pembayaran</Typography>
              <Typography type="body-sm" color="muted" className="mt-1">
                Atur metode yang bisa dipilih kasir di POS, rekening tujuan transfer, dan gambar
                QRIS. Perubahan langsung sampai ke tablet tanpa update aplikasi.
              </Typography>
              {settings?.updatedAt && (
                <Typography type="body-xs" color="muted" className="mt-1">
                  Terakhir diubah {formatDateTimeShort(settings.updatedAt)}
                </Typography>
              )}
            </div>
            {!canEdit && (
              <Chip size="sm" variant="soft">
                <Chip.Label>Hanya lihat — perlu akses admin</Chip.Label>
              </Chip>
            )}
          </div>

          <MethodCard
            icon="mdi:cash"
            title="Tunai"
            description="Selalu tersedia di POS sebagai cadangan kalau jaringan atau aplikasi bank bermasalah."
          >
            <Chip size="sm" color="success" variant="soft">
              <Chip.Label>Selalu aktif</Chip.Label>
            </Chip>
          </MethodCard>

          <MethodCard
            icon="mdi:bank-transfer"
            title="Transfer Bank"
            description="Rekening tampil di layar pembayaran POS dan di struk. Kasir memeriksa mutasi sebelum menyelesaikan transaksi."
          >
            <SwitchInput fieldName="transferEnabled" fieldLabel="Terima transfer bank" />
            {(transferEnabled || formState.errors.bankAccounts) && <BankAccountsField />}
          </MethodCard>

          <MethodCard
            icon="mdi:qrcode"
            title="QRIS"
            description="QRIS statis dari bank. Pelanggan memindai dari layar POS, lalu kasir memeriksa notifikasi dana masuk."
          >
            <SwitchInput fieldName="qrisEnabled" fieldLabel="Terima QRIS" />
            {qrisEnabled && (
              <>
                <QrisImageField />
                <TextInput
                  fieldName="qrisMerchantName"
                  fieldLabel="Nama Merchant"
                  placeholder="Contoh: DOLPHIN LAUNDRY"
                  description="Ditampilkan di bawah QR supaya pelanggan yakin tujuan pembayarannya benar."
                />
              </>
            )}
          </MethodCard>

          <TaxSettingsCard />

          {canEdit && (
            <div className="sticky bottom-0 z-10 -mx-6 flex justify-end gap-2 border-t border-divider bg-background/90 px-6 py-3 backdrop-blur">
              <Button
                variant="secondary"
                isDisabled={!formState.isDirty || isSaving}
                onPress={() => settings && reset(toForm(settings))}
              >
                Batalkan
              </Button>
              <Button type="submit" isPending={isSaving} isDisabled={!formState.isDirty}>
                <Icon icon="mdi:content-save-outline" width={16} />
                Simpan
              </Button>
            </div>
          )}
        </form>
      </FormProvider>
    </FormModeProvider>
  );
}
