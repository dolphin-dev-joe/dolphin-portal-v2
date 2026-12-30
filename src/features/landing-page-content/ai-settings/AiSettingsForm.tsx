import { useEffect } from "react";
import { Button, Card, Chip, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useCustom, useCustomMutation, type HttpError } from "@refinedev/core";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import LoadingScreen from "@components/loading/LoadingScreen";
import { RadioInput } from "@components/inputs/RadioInput";
import { SelectInput } from "@components/inputs/SelectInput";
import SwitchInput from "@components/inputs/SwitchInput";
import { MethodCard } from "@features/pos/payment-settings/MethodCard";
import { formatDateTimeShort } from "@utils/date";
import { ApiKeyCard } from "./ApiKeyCard";
import { ModelTest } from "./ModelTest";
import {
  AI_MODELS_URL,
  AI_SETTINGS_URL,
  NO_FALLBACK,
  type IAiModel,
  type IAiSettings,
  type IAiSettingsForm,
  type ReasoningEffort,
} from "./interfaces";

const EMPTY: IAiSettingsForm = {
  enabled: false,
  model: "",
  fallbackModel: NO_FALLBACK,
  reasoningEffort: "none",
};

const EFFORT_OPTIONS: Record<ReasoningEffort, { label: string; description: string }> = {
  none: { label: "Mati", description: "Langsung menjawab. Paling cepat dan hemat." },
  low: { label: "Rendah", description: "Berpikir sebentar." },
  medium: { label: "Sedang", description: "Lebih teliti, sedikit lebih lama." },
  high: { label: "Tinggi", description: "Paling teliti, paling lama." },
};

function errorMessage(error?: HttpError | null): string {
  if (error?.statusCode === 403) return "Hanya admin yang boleh mengatur asisten AI.";
  if (error?.statusCode === 404) return "Pengaturan AI belum tersedia di server. Perbarui dolphin-api dulu.";
  if (error?.statusCode === 503) return "Pengaturan AI belum siap di server (migrasi 0019_ai_settings belum dijalankan).";
  return error?.message || "Gagal memuat atau menyimpan pengaturan AI. Coba lagi.";
}

function toForm({ enabled, model, fallbackModel, reasoningEffort }: IAiSettings): IAiSettingsForm {
  return { enabled, model, fallbackModel: fallbackModel ?? NO_FALLBACK, reasoningEffort };
}

/** Select options; a saved model the provider no longer offers stays visible. */
function modelOptions(models: IAiModel[], saved?: string | null) {
  const options = models.map((m) => ({ id: m.id, label: `${m.name} · ${m.vendor}` }));
  if (saved && !models.some((m) => m.id === saved)) {
    options.push({ id: saved, label: `${saved} (tidak ada di daftar Groq)` });
  }
  return options;
}

export function AiSettingsForm() {
  const { result, query } = useCustom<{ data: IAiSettings }>({
    url: AI_SETTINGS_URL,
    method: "get",
    errorNotification: false,
  });
  const settings = result?.data?.data;
  const keyReady = !!settings?.hasKey && !settings.keyUnreadable;

  const { result: modelsResult, query: modelsQuery } = useCustom<{ data: IAiModel[] }>({
    url: AI_MODELS_URL,
    method: "get",
    errorNotification: false,
    queryOptions: { enabled: keyReady },
  });
  const models = (keyReady && modelsResult?.data?.data) || [];

  const methods = useForm<IAiSettingsForm>({ defaultValues: EMPTY });
  const { control, reset, handleSubmit, setValue, formState } = methods;
  const [enabled, model, reasoningEffort] = useWatch({
    control,
    name: ["enabled", "model", "reasoningEffort"],
  });

  useEffect(() => {
    if (settings) reset(toForm(settings), { keepDirtyValues: true });
  }, [settings, reset]);

  // Not every model can switch reasoning off: keep a level this one accepts.
  const efforts = models.find((m) => m.id === model)?.reasoningEfforts ?? [];
  useEffect(() => {
    if (efforts.length > 0 && !efforts.includes(reasoningEffort)) {
      setValue("reasoningEffort", efforts[0], { shouldDirty: true });
    }
  }, [efforts, reasoningEffort, setValue]);

  const { mutate, mutation } = useCustomMutation<{ data: IAiSettings }>();
  const isSaving = mutation.isPending;

  const onSubmit = (values: IAiSettingsForm) => {
    if (values.fallbackModel === values.model) {
      methods.setError("fallbackModel", { message: "Pilih model yang berbeda dari model utama." });
      return;
    }
    mutate(
      {
        url: AI_SETTINGS_URL,
        method: "put",
        values: {
          ...values,
          fallbackModel: values.fallbackModel === NO_FALLBACK ? null : values.fallbackModel,
        },
        successNotification: {
          type: "success",
          message: "Pengaturan AI disimpan. Website mengikuti dalam 30 detik.",
        },
        errorNotification: (error) => ({ type: "error", message: errorMessage(error) }),
      },
      {
        onSuccess: (res) => {
          const saved = res.data?.data;
          if (saved) reset(toForm(saved));
          query.refetch();
        },
      },
    );
  };

  if (query.isLoading) return <LoadingScreen />;

  if (query.isError || !settings) {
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

  const status = !enabled
    ? { color: "default" as const, label: "Nonaktif" }
    : keyReady
      ? { color: "success" as const, label: "Aktif" }
      : { color: "warning" as const, label: "Menunggu API key" };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4 md:gap-6 md:p-6 lg:p-8">
      <div className="min-w-0 space-y-1">
        <Typography type="h3">Asisten AI</Typography>
        <Typography type="body-sm" color="muted">
          Chat di website yang menjawab pertanyaan pengunjung soal parfum, harga dan layanan.
        </Typography>
        <Typography type="body-xs" color="muted">
          Terakhir diubah {formatDateTimeShort(settings.updatedAt)}
        </Typography>
      </div>

      <ApiKeyCard
        settings={settings}
        onChanged={async () => {
          const { data } = await query.refetch();
          // A replaced key may have access to other models.
          if (data?.data?.data?.hasKey) modelsQuery.refetch();
        }}
      />

      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 md:gap-6">
          <MethodCard
            icon="mdi:robot-happy-outline"
            tone="blue"
            title="Asisten di website"
            badge={
              <Chip size="sm" variant="soft" color={status.color}>
                <Chip.Label>{status.label}</Chip.Label>
              </Chip>
            }
            description="Kalau dimatikan, pengunjung yang bertanya mendapat pesan bahwa asisten sedang tidak tersedia."
            action={
              <SwitchInput
                fieldName="enabled"
                fieldLabel="Nyalakan asisten AI"
                hideLabel
                className=""
              />
            }
          />

          <MethodCard
            icon="mdi:brain"
            tone="purple"
            title="Model"
            description="Daftar model diambil langsung dari Groq, sesuai API key yang tersimpan."
          >
            {!keyReady ? (
              <Typography type="body-sm" color="muted" className="mt-2">
                Simpan API key dulu untuk melihat model yang tersedia.
              </Typography>
            ) : modelsQuery.isLoading ? (
              <Typography type="body-sm" color="muted" className="mt-2">
                Memuat daftar model…
              </Typography>
            ) : modelsQuery.isError ? (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <Typography type="body-sm" className="text-danger">
                  Daftar model gagal dimuat dari Groq.
                </Typography>
                <Button size="sm" variant="secondary" onPress={() => modelsQuery.refetch()}>
                  <Icon icon="mdi:refresh" width={16} />
                  Coba lagi
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-x-4 md:grid-cols-2">
                  <SelectInput
                    fieldName="model"
                    fieldLabel="Model utama"
                    isRequired
                    requiredMessage="Pilih model utama."
                    options={modelOptions(models, settings.model)}
                  />
                  <SelectInput
                    fieldName="fallbackModel"
                    fieldLabel="Model cadangan"
                    description="Menjawab kalau model utama gagal atau terlalu lama."
                    options={[
                      { id: NO_FALLBACK, label: "Tanpa cadangan" },
                      ...modelOptions(models, settings.fallbackModel),
                    ]}
                  />
                </div>
                {efforts.length > 0 && (
                  <RadioInput
                    fieldName="reasoningEffort"
                    fieldLabel="Tingkat berpikir"
                    variant="card"
                    cols={efforts.length === 4 ? 4 : 3}
                    options={efforts.map((value) => ({ value, ...EFFORT_OPTIONS[value] }))}
                  />
                )}
                {model && (
                  <ModelTest
                    key={`${model}:${reasoningEffort}`}
                    model={model}
                    reasoningEffort={reasoningEffort}
                  />
                )}
              </>
            )}
          </MethodCard>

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
                    onPress={() => reset(toForm(settings))}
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
    </div>
  );
}
