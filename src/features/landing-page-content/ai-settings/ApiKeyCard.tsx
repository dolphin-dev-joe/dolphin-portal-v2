import { useState } from "react";
import { Button, Chip, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useCustomMutation, type HttpError } from "@refinedev/core";
import { FormProvider, useForm } from "react-hook-form";

import { AlertDialog } from "@components/alert-dialog";
import { TextInput } from "@components/inputs/TextInput";
import { MethodCard } from "@features/pos/payment-settings/MethodCard";
import { formatDateTimeShort } from "@utils/date";
import { AI_KEY_URL, GROQ_KEYS_URL, type IAiSettings } from "./interfaces";

function keyErrorMessage(error: HttpError): string {
  if (error.statusCode === 400) return "API key ditolak Groq. Periksa lagi, lalu tempel ulang.";
  if (error.statusCode === 502) return "Groq sedang tidak bisa dihubungi. Coba lagi sebentar.";
  if (error.statusCode === 503) return "Server belum siap menyimpan API key (AI_CONFIG_SECRET).";
  return error.message || "Gagal menyimpan API key. Coba lagi.";
}

interface ApiKeyCardProps {
  settings: IAiSettings;
  /** Called after the key was saved or deleted. */
  onChanged: () => void;
}

/** Add, replace or delete the provider's API key. The key never comes back. */
export function ApiKeyCard({ settings, onChanged }: ApiKeyCardProps) {
  const { hasKey, keyLast4, keyUpdatedAt, keyUnreadable, canStoreKey } = settings;
  const [isReplacing, setIsReplacing] = useState(false);
  const isEditing = !hasKey || keyUnreadable || isReplacing;

  const methods = useForm<{ apiKey: string }>({ defaultValues: { apiKey: "" } });
  const { mutate, mutateAsync, mutation } = useCustomMutation<{ data: IAiSettings }>();

  const close = () => {
    methods.reset();
    setIsReplacing(false);
  };

  const save = ({ apiKey }: { apiKey: string }) =>
    mutate(
      {
        url: AI_KEY_URL,
        method: "put",
        values: { apiKey: apiKey.trim() },
        successNotification: { type: "success", message: "API key diperiksa dan disimpan." },
        errorNotification: false,
      },
      {
        onSuccess: () => {
          close();
          onChanged();
        },
        onError: (error) =>
          methods.setError("apiKey", { message: keyErrorMessage(error as HttpError) }),
      },
    );

  const remove = async () => {
    try {
      await mutateAsync({
        url: AI_KEY_URL,
        method: "delete",
        values: {},
        successNotification: { type: "success", message: "API key dihapus." },
        errorNotification: { type: "error", message: "Gagal menghapus API key. Coba lagi." },
      });
      onChanged();
    } catch {
      // Already shown by errorNotification.
    }
  };

  return (
    <MethodCard
      icon="mdi:key-variant"
      tone="amber"
      title="API key Groq"
      badge={
        <Chip size="sm" variant="soft" color={hasKey && !keyUnreadable ? "success" : "warning"}>
          <Chip.Label>
            {keyUnreadable ? "Perlu diisi ulang" : hasKey ? "Tersimpan" : "Belum ada"}
          </Chip.Label>
        </Chip>
      }
      description="Dipakai website untuk memanggil AI. Disimpan terenkripsi dan tidak pernah ditampilkan lagi."
    >
      {!canStoreKey && (
        <Typography type="body-sm" className="mt-2 text-warning">
          Server belum siap menyimpan API key. Isi AI_CONFIG_SECRET di dolphin-api dulu.
        </Typography>
      )}
      {keyUnreadable && (
        <Typography type="body-sm" className="mt-2 text-warning">
          API key lama tidak bisa dibaca karena AI_CONFIG_SECRET di server berubah. Isi lagi.
        </Typography>
      )}

      {isEditing ? (
        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(save)}>
            <TextInput
              fieldName="apiKey"
              fieldLabel="API key"
              placeholder="gsk_…"
              isPassword
              isRequired
              requiredMessage="Isi API key dulu."
              isDisabled={!canStoreKey || mutation.isPending}
              description={
                <>
                  Buat di{" "}
                  <a
                    href={GROQ_KEYS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-accent hover:underline"
                  >
                    console.groq.com/keys
                  </a>
                  . Key diperiksa ke Groq sebelum disimpan.
                </>
              }
            />
            <div className="mt-4 flex justify-end gap-2">
              {isReplacing && (
                <Button variant="secondary" isDisabled={mutation.isPending} onPress={close}>
                  Batal
                </Button>
              )}
              <Button type="submit" isDisabled={!canStoreKey} isPending={mutation.isPending}>
                Periksa & simpan
              </Button>
            </div>
          </form>
        </FormProvider>
      ) : (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <Typography type="body-sm" className="font-mono">
              ••••••••{keyLast4}
            </Typography>
            {keyUpdatedAt && (
              <Typography type="body-xs" color="muted">
                Disimpan {formatDateTimeShort(keyUpdatedAt)}
              </Typography>
            )}
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onPress={() => setIsReplacing(true)}>
              <Icon icon="mdi:key-change" width={16} />
              Ganti
            </Button>
            <AlertDialog
              triggerLabel="Hapus"
              triggerVariant="danger-soft"
              title="Hapus API key?"
              description="Asisten AI di website berhenti menjawab sampai API key baru disimpan."
              confirmLabel="Hapus"
              cancelLabel="Batal"
              isDisabled={mutation.isPending}
              onConfirm={remove}
            />
          </div>
        </div>
      )}
    </MethodCard>
  );
}
