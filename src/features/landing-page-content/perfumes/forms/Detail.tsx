import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { usePathname } from "@hooks/usePathname";

import SwitchInput from "@components/inputs/SwitchInput";
import { NumberInput } from "@components/inputs/NumberInput";
import { TextInput } from "@components/inputs/TextInput";
import { AutoCompleteInput } from "@components/inputs/AutoCompleteInput";
import { usePerfumeCategoryOptions } from "@features/global/lookup/usePerfumeCategoryOptions";
import { useNextSortOrder } from "@/hooks/useNextSortOrder";
import { usePosPerfumes } from "../usePosPerfumes";

export default function PerfumeForm() {
  const { options: categoryOptions, isLoading: isCategoriesLoading } =
    usePerfumeCategoryOptions();

  const pathname = usePathname();
  const isCreate = pathname.includes("/create");
  const nextSortOrder = useNextSortOrder("perfumes/next-sort-order");
  const { setValue, watch } = useFormContext();
  const { options: posOptions, byId: posPerfumes, isLoading: posLoading } = usePosPerfumes();
  const posPerfumeId = watch("posPerfumeId") as string | null | undefined;
  const linkedPerfume = posPerfumeId ? posPerfumes.get(String(posPerfumeId)) : undefined;

  useEffect(() => {
    if (isCreate && nextSortOrder !== null) {
      setValue("sortOrder", nextSortOrder);
    }
  }, [isCreate, nextSortOrder, setValue]);

  // Show the POS name as soon as a perfume is picked (the API sets it too).
  useEffect(() => {
    if (linkedPerfume) {
      setValue("name", linkedPerfume.name, { shouldDirty: true });
    }
  }, [linkedPerfume, setValue]);

  return (
    <>
      <AutoCompleteInput
        fieldName="categoryId"
        fieldLabel="Kategori"
        placeholder="Pilih kategori..."
        options={categoryOptions}
        isDisabled={isCategoriesLoading}
        isRequired
      />

      {/* POS link: a linked perfume follows the POS name and availability (API migration 0016) */}
      <AutoCompleteInput
        fieldName="posPerfumeId"
        fieldLabel="Parfum POS (nama ikut POS)"
        placeholder="Tidak terhubung — nama diisi manual"
        options={posOptions}
        isDisabled={posLoading}
        description={
          linkedPerfume
            ? "Nama dan ketersediaan mengikuti parfum POS ini. Kosongkan (×) untuk mengatur manual."
            : "Pilih parfum POS supaya nama di website sama dengan di kasir, dan otomatis tersembunyi kalau parfum dinonaktifkan di POS."
        }
      />

      <TextInput
        fieldName="name"
        fieldLabel="Nama (Indonesia)"
        placeholder="Nama parfum"
        isRequired
        isDisabled={!!posPerfumeId}
        description={
          posPerfumeId
            ? "Terkunci: nama diambil dari POS. Ubah di Kasir (POS) → Katalog & Harga → Parfum."
            : undefined
        }
      />

      <TextInput
        fieldName="nameEn"
        fieldLabel="Nama (Inggris)"
        placeholder="Nama parfum dalam bahasa Inggris"
      />

      <NumberInput fieldName="sortOrder" fieldLabel="Urutan" />

      <SwitchInput
        fieldName="isActive"
        fieldLabel="Tampil di website"
        description={
          linkedPerfume && !linkedPerfume.isActive
            ? "Parfum ini nonaktif di POS, jadi tetap tersembunyi di website sampai diaktifkan lagi di kasir."
            : "Matikan untuk menyembunyikan parfum ini dari website."
        }
      />
    </>
  );
}
