import React, { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { usePathname } from "@hooks/usePathname";

import { AutoCompleteInput } from "@components/inputs/AutoCompleteInput";
import { TextInput } from "@components/inputs/TextInput";
import { NumberInput } from "@components/inputs/NumberInput";
import { TextAreaInput } from "@components/inputs/TextareaInput";
import { usePricingCategoryOptions } from "@features/global/lookup/usePricingCategoryOptions";
import { useNextSortOrder } from "@/hooks/useNextSortOrder";
import SwitchInput from "@components/inputs/SwitchInput";
import { formatRupiah, usePosServices } from "../usePosServices";

export default function PricingItemForm() {
  const { options: categoryOptions, isLoading } = usePricingCategoryOptions();

  const pathname = usePathname();
  const isCreate = pathname.includes("/create");
  const nextSortOrder = useNextSortOrder("pricings/next-sort-order");
  const { setValue, watch } = useFormContext();
  const { options: posOptions, byId: posServices, isLoading: posLoading } = usePosServices();
  const posServiceId = watch("posServiceId") as string | null | undefined;
  const linkedService = posServiceId ? posServices.get(posServiceId) : undefined;

  useEffect(() => {
    if (isCreate && nextSortOrder !== null) {
      setValue("sortOrder", nextSortOrder);
    }
  }, [isCreate, nextSortOrder, setValue]);

  // Show the POS price as soon as a service is picked (the API sets it too).
  useEffect(() => {
    if (linkedService) {
      setValue("price", Number(linkedService.price), { shouldDirty: true });
    }
  }, [linkedService, setValue]);

  return (
    <>
      {/* Category ID - AutoComplete */}
      <AutoCompleteInput
        fieldName="categoryId"
        fieldLabel="Category"
        placeholder="Select a category..."
        options={categoryOptions}
        isDisabled={isLoading}
        isRequired
      />

      {/* Name (Indonesian) */}
      <TextInput
        fieldName="name"
        fieldLabel="Name (Indonesian)"
        placeholder="Enter item name in Indonesian"
        isRequired
      />

      {/* Name (English) */}
      <TextInput
        fieldName="nameEn"
        fieldLabel="Name (English)"
        placeholder="Enter item name in English"
      />

      {/* POS link: a linked item's price follows the POS (migration 0015) */}
      <AutoCompleteInput
        fieldName="posServiceId"
        fieldLabel="Layanan POS (harga ikut POS)"
        placeholder="Tidak terhubung — harga diisi manual"
        options={posOptions}
        isDisabled={posLoading}
        description={
          linkedService
            ? "Harga mengikuti layanan POS ini. Kosongkan (×) untuk kembali ke harga manual."
            : "Pilih layanan POS supaya harga di landing page otomatis sama dengan harga di POS."
        }
      />

      {/* Price */}
      <NumberInput
        fieldName="price"
        fieldLabel="Price"
        isRequired
        step={0.01}
        isDisabled={!!posServiceId}
        description={
          posServiceId
            ? linkedService
              ? `Terkunci: ${formatRupiah(linkedService.price)} dari POS. Ubah di Kasir (POS) → Katalog & Harga → Layanan.`
              : "Terkunci: harga diambil dari POS saat disimpan."
            : undefined
        }
      />

      {/* Unit (Indonesian) */}
      <TextInput
        fieldName="unit"
        fieldLabel="Unit (Indonesian)"
        placeholder="e.g., kg, pcs, psg"
        isRequired
      />

      {/* Unit (English) */}
      <TextInput
        fieldName="unitEn"
        fieldLabel="Unit (English)"
        placeholder="e.g., pairs, pieces"
      />

      {/* Duration Text (Indonesian) */}
      <TextInput
        fieldName="durationText"
        fieldLabel="Duration Text (Indonesian)"
        placeholder="e.g., 2 hari, 24 jam"
      />

      {/* Duration Text (English) */}
      <TextInput
        fieldName="durationTextEn"
        fieldLabel="Duration Text (English)"
        placeholder="e.g., 2 days, 24 hours"
      />

      {/* Notes (Indonesian) */}
      <TextAreaInput
        fieldName="notes"
        fieldLabel="Notes (Indonesian)"
        placeholder="Enter notes in Indonesian"
        maxLength={500}
      />

      {/* Notes (English) */}
      <TextAreaInput
        fieldName="notesEn"
        fieldLabel="Notes (English)"
        placeholder="Enter notes in English"
        maxLength={500}
      />

      {/* Sort Order */}
      <NumberInput fieldName="sortOrder" fieldLabel="Sort Order" />

      {/* Active Status */}
      <SwitchInput
        fieldName="isActive"
        fieldLabel="Active Status"
        description="Enable or disable this item"
      />
    </>
  );
}
