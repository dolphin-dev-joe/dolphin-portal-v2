import { useEffect } from "react";
import { Card, Chip, Typography } from "@heroui/react";
import { Icon } from "@iconify/react";
import { useFormContext, useWatch } from "react-hook-form";

import { NumberInput } from "@components/inputs/NumberInput";
import { RadioInput } from "@components/inputs/RadioInput";
import { SelectInput } from "@components/inputs/SelectInput";
import SwitchInput from "@components/inputs/SwitchInput";
import { TextInput } from "@components/inputs/TextInput";
import { formatIDR } from "@features/pos/transactions/config";
import { TAX_PRESETS, type IPaymentSettingsForm } from "./interfaces";

const EXAMPLE_SUBTOTAL = 100_000;

/**
 * Pajak — UI only for now. The values live in the form but are never sent
 * to the API or used by the POS, so the card says so.
 */
export function TaxSettingsCard() {
  const { control, setValue } = useFormContext<IPaymentSettingsForm>();
  const tax = useWatch({ control, name: "tax" });

  // Picking a preset fills name and rate; "Atur sendiri" leaves them editable.
  useEffect(() => {
    const preset = TAX_PRESETS.find((p) => p.id === tax?.preset);
    if (preset && preset.id !== "custom") {
      setValue("tax.name", preset.name);
      setValue("tax.rate", preset.rate);
    }
  }, [tax?.preset, setValue]);

  const rate = Number(tax?.rate) || 0;
  const isCustom = tax?.preset === "custom";
  const inclusive = tax?.mode === "inclusive";
  const taxAmount = inclusive
    ? Math.round(EXAMPLE_SUBTOTAL - EXAMPLE_SUBTOTAL / (1 + rate / 100))
    : Math.round((EXAMPLE_SUBTOTAL * rate) / 100);
  const total = inclusive ? EXAMPLE_SUBTOTAL : EXAMPLE_SUBTOTAL + taxAmount;

  return (
    <Card className="w-full" variant="secondary">
      <Card.Header>
        <div className="flex flex-wrap items-center gap-2">
          <Card.Title>Pajak</Card.Title>
          <Chip size="sm" color="warning" variant="soft">
            <Chip.Label>Belum aktif · tampilan saja</Chip.Label>
          </Chip>
        </div>
        <Card.Description>
          Pengaturan ini belum disimpan dan belum dipakai POS. Akan diaktifkan setelah kebijakan
          pajak outlet dipastikan.
        </Card.Description>
      </Card.Header>
      <Card.Content className="p-6 pt-0">
        <SwitchInput
          fieldName="tax.enabled"
          fieldLabel="Kenakan pajak di transaksi"
          description="Kalau aktif, POS menampilkan baris pajak di keranjang, struk, dan nota."
        />

        {tax?.enabled && (
          <>
            <div className="grid grid-cols-1 gap-x-4 md:grid-cols-3">
              <SelectInput
                fieldName="tax.preset"
                fieldLabel="Jenis Pajak"
                options={TAX_PRESETS.map((p) => ({ id: p.id, label: p.label }))}
              />
              <TextInput
                fieldName="tax.name"
                fieldLabel="Nama di Struk"
                placeholder="Contoh: PPN"
                isDisabled={!isCustom}
              />
              <NumberInput
                fieldName="tax.rate"
                fieldLabel="Tarif (%)"
                minValue={0}
                maxValue={100}
                step={0.5}
                isDisabled={!isCustom}
              />
            </div>

            <RadioInput
              fieldName="tax.mode"
              fieldLabel="Cara Hitung"
              options={[
                { value: "exclusive", label: "Ditambahkan ke total (harga belum termasuk pajak)" },
                { value: "inclusive", label: "Sudah termasuk di harga layanan" },
              ]}
            />

            <div className="mt-4 rounded-xl border border-divider bg-surface p-4">
              <Typography type="body-xs" color="muted" className="mb-2">
                Contoh struk
              </Typography>
              <div className="flex justify-between">
                <Typography type="body-sm">Subtotal</Typography>
                <Typography type="body-sm">{formatIDR(EXAMPLE_SUBTOTAL)}</Typography>
              </div>
              <div className="flex justify-between">
                <Typography type="body-sm" color="muted">
                  {tax.name || "Pajak"} {rate}%{inclusive ? " (termasuk)" : ""}
                </Typography>
                <Typography type="body-sm" color="muted">
                  {formatIDR(taxAmount)}
                </Typography>
              </div>
              <div className="mt-2 flex justify-between border-t border-divider pt-2">
                <Typography type="body-sm" className="font-semibold">
                  Total
                </Typography>
                <Typography type="body-sm" className="font-semibold">
                  {formatIDR(total)}
                </Typography>
              </div>
            </div>
          </>
        )}

        <div className="mt-4 flex gap-2 rounded-xl bg-accent/10 p-4">
          <Icon icon="mdi:information-outline" className="mt-0.5 shrink-0 text-accent" width={18} />
          <div className="flex flex-col gap-1">
            <Typography type="body-xs">
              PPN hanya boleh dipungut oleh Pengusaha Kena Pajak (PKP), wajib bagi usaha dengan
              omzet di atas Rp4,8 miliar per tahun. Sejak 2025 tarif PPN 12%, tetapi untuk
              barang/jasa umum dihitung dari DPP 11/12, jadi efektifnya 11%.
            </Typography>
            <Typography type="body-xs" color="muted">
              UMKM non-PKP membayar PPh Final 0,5% dari omzet (PP 55/2022). Pajak itu ditanggung
              pemilik usaha dan tidak ditagihkan ke pelanggan, jadi biarkan pengaturan ini mati.
              Pastikan ke konsultan pajak sebelum mengaktifkan.
            </Typography>
          </div>
        </div>
      </Card.Content>
    </Card>
  );
}
