import { useRef, useState } from "react";
import { Button, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useNotification } from "@refinedev/core";
import { useFormContext, useWatch } from "react-hook-form";

import { useFormMode } from "@contexts/FormModeContext";
import { uploadImage } from "@lib/uploadImage";
import { QRIS_UPLOAD_FOLDER, type IPaymentSettingsForm } from "./interfaces";

/** Static QRIS image printed by the bank, shown full screen on the POS. */
export function QrisImageField() {
  const { isShow } = useFormMode();
  const { open } = useNotification();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const {
    control,
    setValue,
    clearErrors,
    formState: { errors },
  } = useFormContext<IPaymentSettingsForm>();
  const imageUrl = useWatch({ control, name: "qrisImageUrl" });
  const error = errors.qrisImageUrl?.message;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploading(true);
      const url = await uploadImage(file, QRIS_UPLOAD_FOLDER);
      setValue("qrisImageUrl", url, { shouldDirty: true });
      clearErrors("qrisImageUrl");
    } catch (err) {
      open?.({
        type: "error",
        message: "Gagal mengunggah gambar QRIS",
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const pick = () => !isShow && !isUploading && fileInputRef.current?.click();

  return (
    <div className="mt-4 flex flex-col gap-2">
      <Typography type="body-sm" className="font-medium">
        Gambar QRIS
      </Typography>

      {imageUrl ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <img
            src={imageUrl}
            alt="QRIS"
            className="w-56 rounded-xl border border-separator bg-white object-contain p-2"
          />
          {!isShow && (
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" onPress={pick} isDisabled={isUploading}>
                <Icon icon={isUploading ? "mdi:loading" : "mdi:image-edit-outline"} width={16} />
                {isUploading ? "Mengunggah…" : "Ganti"}
              </Button>
              <Button
                size="sm"
                variant="danger-soft"
                onPress={() => setValue("qrisImageUrl", null, { shouldDirty: true })}
              >
                <Icon icon="mdi:trash-can-outline" width={16} />
                Hapus
              </Button>
            </div>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          disabled={isShow}
          className="flex w-full max-w-sm flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-separator bg-surface p-6 text-center transition-colors hover:border-accent disabled:cursor-not-allowed disabled:hover:border-separator"
        >
          <Icon
            icon={isUploading ? "mdi:loading" : "mdi:qrcode-scan"}
            className={`text-3xl text-muted-foreground ${isUploading ? "animate-spin" : ""}`}
          />
          <Typography type="body-sm" color="muted">
            {isUploading ? "Mengunggah…" : "Klik untuk unggah gambar QRIS dari bank"}
          </Typography>
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleFile}
        className="hidden"
        disabled={isShow}
      />

      <Typography type="body-xs" color="muted">
        PNG/JPG/WebP, maks 5 MB. Pakai file asli dari bank (bukan foto layar) supaya mudah dipindai.
      </Typography>
      {error && (
        <Typography type="body-sm" className="text-danger">
          {String(error)}
        </Typography>
      )}
    </div>
  );
}
