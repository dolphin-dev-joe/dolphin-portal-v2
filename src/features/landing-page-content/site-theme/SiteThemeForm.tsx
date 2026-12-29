import { useEffect } from "react";
import { Button, Card, Chip, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useCustom, useCustomMutation, type HttpError } from "@refinedev/core";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import LoadingScreen from "@components/loading/LoadingScreen";
import { RadioInput, type RadioOption } from "@components/inputs/RadioInput";
import SwitchInput from "@components/inputs/SwitchInput";
import { MethodCard } from "@features/pos/payment-settings/MethodCard";
import { formatDateTimeShort } from "@utils/date";
import {
  WEBSITE_URL,
  SITE_THEME_URL,
  type ISiteTheme,
  type ISiteThemeForm,
  type SiteThemeName,
} from "./interfaces";

const EMPTY: ISiteThemeForm = { enabled: false, theme: "christmas", intensity: "normal" };

const icon = (name: string) => <Icon icon={name} width={18} />;

/** In calendar order. */
const THEME_OPTIONS: (RadioOption & { value: SiteThemeName })[] = [
  {
    value: "imlek",
    label: "Imlek",
    description: "Latar merah, lampion dan atap kelenteng.",
    icon: icon("mdi:lightbulb-outline"),
  },
  {
    value: "ramadan",
    label: "Ramadan",
    description: "Malam hijau, bulan sabit, masjid dan lentera.",
    icon: icon("mdi:moon-waning-crescent"),
  },
  {
    value: "nyepi",
    label: "Nyepi",
    description: "Malam di Bali: gapura, pura dan Gunung Agung.",
    icon: icon("mdi:weather-night"),
  },
  {
    value: "idul-fitri",
    label: "Idul Fitri",
    description: "Seperti Ramadan, dengan ketupat.",
    icon: icon("mdi:mosque"),
  },
  {
    value: "paskah",
    label: "Paskah",
    description: "Fajar, salib di atas bukit dan telur di rumput.",
    icon: icon("mdi:egg-easter"),
  },
  {
    value: "idul-adha",
    label: "Idul Adha",
    description: "Senja di padang rumput dengan domba.",
    icon: icon("mdi:sheep"),
  },
  {
    value: "kemerdekaan",
    label: "17 Agustus",
    description: "Merah putih, umbul-umbul dan Monas.",
    icon: icon("mdi:flag-variant"),
  },
  {
    value: "christmas",
    label: "Natal",
    description: "Salju yang bisa dimainkan pengunjung.",
    icon: icon("mdi:snowflake"),
  },
];

const INTENSITY_OPTIONS: RadioOption[] = [
  {
    value: "light",
    label: "Ringan",
    description: "Salju tipis, tidak ramai.",
  },
  {
    value: "normal",
    label: "Sedang",
    description: "Pas untuk sehari-hari.",
  },
  {
    value: "heavy",
    label: "Lebat",
    description: "Salju ramai dan cepat menumpuk.",
  },
];

function errorMessage(error?: HttpError | null): string {
  if (error?.statusCode === 404) return "Tema musiman belum tersedia di server. Perbarui dolphin-api dulu.";
  return error?.message || "Gagal memuat atau menyimpan tema musiman. Coba lagi.";
}

function toForm({ enabled, theme, intensity }: ISiteTheme): ISiteThemeForm {
  return { enabled, theme, intensity };
}

export function SiteThemeForm() {
  const { result, query } = useCustom<{ data: ISiteTheme }>({
    url: SITE_THEME_URL,
    method: "get",
    errorNotification: false,
  });
  const theme = result?.data?.data;

  const methods = useForm<ISiteThemeForm>({ defaultValues: EMPTY });
  const { control, reset, handleSubmit, formState } = methods;
  const [enabled, selected] = useWatch({ control, name: ["enabled", "theme"] });
  const selectedLabel = THEME_OPTIONS.find((option) => option.value === selected)?.label;

  useEffect(() => {
    if (theme) reset(toForm(theme));
  }, [theme, reset]);

  const { mutate, mutation } = useCustomMutation<{ data: ISiteTheme }>();
  const isSaving = mutation.isPending;

  const onSubmit = (values: ISiteThemeForm) => {
    mutate(
      {
        url: SITE_THEME_URL,
        method: "put",
        values,
        successNotification: {
          type: "success",
          message: values.enabled
            ? `Tema ${selectedLabel} aktif di website.`
            : "Tema dimatikan. Website kembali ke tampilan biasa.",
        },
        errorNotification: (error) => ({ type: "error", message: errorMessage(error) }),
      },
      {
        onSuccess: () => {
          reset(values);
          query.refetch();
        },
      },
    );
  };

  if (query.isLoading) return <LoadingScreen />;

  if (query.isError) {
    return (
      <div className="mx-auto max-w-4xl p-6">
        <Card variant="secondary">
          <Card.Content className="flex flex-col items-center gap-3 p-8 text-center">
            <Icon icon="mdi:alert-circle-outline" className="text-4xl text-danger" />
            <Typography type="body-sm">{errorMessage(query.error as HttpError | null)}</Typography>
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
    <FormProvider {...methods}>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4 md:gap-6 md:p-6 lg:p-8"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <Typography type="h3">Tema Musiman</Typography>
            <Typography type="body-sm" color="muted">
              Hiasi website untuk hari raya. Satu tema aktif dalam satu waktu.
            </Typography>
            {theme?.updatedAt && (
              <Typography type="body-xs" color="muted">
                Terakhir diubah {formatDateTimeShort(theme.updatedAt)}
              </Typography>
            )}
          </div>
          <Button
            variant="secondary"
            onPress={() => window.open(WEBSITE_URL, "_blank", "noopener,noreferrer")}
          >
            <Icon icon="mdi:open-in-new" width={16} />
            Lihat website
          </Button>
        </div>

        <MethodCard
          icon="mdi:palette-outline"
          tone="blue"
          title="Tema di website"
          badge={
            <Chip size="sm" variant="soft" color={enabled ? "success" : "default"}>
              <Chip.Label>{enabled ? `${selectedLabel} aktif` : "Nonaktif"}</Chip.Label>
            </Chip>
          }
          description={
            selected === "christmas"
              ? "Salju turun dan menumpuk di ujung bawah halaman, tanpa menutupi isi website. Pengunjung bisa menggulungnya jadi bola salju atau manusia salju."
              : "Mengganti latar bagian paling atas beranda dan menambahkan ucapan singkat. Tulisan, tombol dan bagian lain website tidak berubah."
          }
          action={
            <SwitchInput
              fieldName="enabled"
              fieldLabel="Nyalakan tema di website"
              hideLabel
              className=""
            />
          }
        >
          {enabled && (
            <RadioInput
              fieldName="theme"
              fieldLabel="Pilih tema"
              variant="card"
              cols={4}
              options={THEME_OPTIONS}
            />
          )}
          {enabled && selected === "christmas" && (
            <RadioInput
              fieldName="intensity"
              fieldLabel="Kelebatan salju"
              variant="card"
              cols={3}
              options={INTENSITY_OPTIONS}
            />
          )}
        </MethodCard>

        <Typography type="body-xs" color="muted">
          Pengunjung yang sedang membuka website melihat perubahan setelah memuat ulang halaman,
          biasanya dalam satu sampai dua menit. Salju Natal turun di semua halaman, dan pengunjung
          bisa mematikannya sendiri lewat tombol kepingan salju.
        </Typography>

        {formState.isDirty && (
          <div className="sticky bottom-3 z-20 sm:bottom-4">
            <Card className="flex-col gap-3 p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-4">
              <div className="flex min-w-0 items-center gap-2">
                <Icon
                  icon="mdi:pencil-circle-outline"
                  width={20}
                  className="shrink-0 text-warning"
                />
                <Typography type="body-sm">Ada perubahan yang belum disimpan</Typography>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  className="flex-1 sm:flex-none"
                  isDisabled={isSaving}
                  onPress={() => reset()}
                >
                  Batalkan
                </Button>
                <Button type="submit" className="flex-1 sm:flex-none" isPending={isSaving}>
                  <Icon icon="mdi:content-save-outline" width={16} />
                  Simpan
                </Button>
              </div>
            </Card>
          </div>
        )}
      </form>
    </FormProvider>
  );
}
