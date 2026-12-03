import { Button, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useFieldArray, useFormContext } from "react-hook-form";

import { TextInput } from "@components/inputs/TextInput";
import { useFormMode } from "@contexts/FormModeContext";
import {
  EMPTY_BANK_ACCOUNT,
  MAX_BANK_ACCOUNTS,
  type IPaymentSettingsForm,
} from "./interfaces";

/** Bank accounts shown on the POS (and the receipt) for a transfer, in order. */
export function BankAccountsField() {
  const { isShow } = useFormMode();
  const {
    control,
    formState: { errors },
  } = useFormContext<IPaymentSettingsForm>();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: "bankAccounts",
  });
  const listError = errors.bankAccounts?.root?.message ?? errors.bankAccounts?.message;

  return (
    <div className="mt-4 flex flex-col gap-3">
      {fields.length === 0 && (
        <div className="flex flex-col items-center gap-1 rounded-xl border-2 border-dashed border-separator p-6 text-center">
          <Icon icon="mdi:bank-outline" className="text-2xl text-muted-foreground" />
          <Typography type="body-sm" color="muted">
            Belum ada rekening. Tambahkan minimal satu supaya kasir bisa menerima transfer.
          </Typography>
        </div>
      )}

      {fields.map((field, index) => (
        <div key={field.id} className="rounded-2xl border border-separator bg-surface-secondary/60 p-4">
          <div>
            <div className="flex items-center justify-between gap-2">
              <Typography type="body-sm" className="font-semibold">
                Rekening {index + 1}
              </Typography>
              {!isShow && (
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    aria-label="Naikkan urutan"
                    isDisabled={index === 0}
                    onPress={() => move(index, index - 1)}
                  >
                    <Icon icon="mdi:arrow-up" width={16} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    isIconOnly
                    aria-label="Turunkan urutan"
                    isDisabled={index === fields.length - 1}
                    onPress={() => move(index, index + 1)}
                  >
                    <Icon icon="mdi:arrow-down" width={16} />
                  </Button>
                  <Button
                    size="sm"
                    variant="danger-soft"
                    isIconOnly
                    aria-label={`Hapus rekening ${index + 1}`}
                    onPress={() => remove(index)}
                  >
                    <Icon icon="mdi:trash-can-outline" width={16} />
                  </Button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 gap-x-4 md:grid-cols-3">
              <TextInput
                fieldName={`bankAccounts.${index}.bankName`}
                fieldLabel="Nama Bank"
                placeholder="Contoh: Bank NTT"
                isRequired
                requiredMessage="Nama bank wajib diisi"
              />
              <TextInput
                fieldName={`bankAccounts.${index}.accountNumber`}
                fieldLabel="Nomor Rekening"
                placeholder="Contoh: 0011223344"
                isRequired
                requiredMessage="Nomor rekening wajib diisi"
                additionalRules={{
                  validate: (v) =>
                    /^[0-9\s.-]+$/.test(String(v ?? "")) ||
                    "Nomor rekening hanya boleh berisi angka",
                }}
              />
              <TextInput
                fieldName={`bankAccounts.${index}.accountHolder`}
                fieldLabel="Atas Nama"
                placeholder="Contoh: Dolphin Laundry"
                isRequired
                requiredMessage="Nama pemilik rekening wajib diisi"
              />
            </div>
          </div>
        </div>
      ))}

      {listError && (
        <Typography type="body-sm" className="text-danger">
          {String(listError)}
        </Typography>
      )}

      {!isShow && fields.length < MAX_BANK_ACCOUNTS && (
        <Button
          variant="secondary"
          className="self-start"
          onPress={() => append({ ...EMPTY_BANK_ACCOUNT })}
        >
          <Icon icon="mdi:plus" width={16} />
          Tambah Rekening
        </Button>
      )}
    </div>
  );
}
