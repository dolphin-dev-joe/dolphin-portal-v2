// POS payment settings (GET / PUT pos/payment-settings): one record that
// tells the tablets which methods to offer, which bank accounts to show for
// a transfer and which static QRIS image to show. Cash is always offered.
export const PAYMENT_SETTINGS_URL = "pos/payment-settings";

/** Roles allowed to save. Others see the page read-only. */
export const PAYMENT_SETTINGS_EDITOR_ROLES = ["admin", "super_admin"];

/** Folder on the public image bucket for QRIS images. */
export const QRIS_UPLOAD_FOLDER = "pos-qris";

export const MAX_BANK_ACCOUNTS = 10;

export interface IBankAccount {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface IPaymentSettings {
  transferEnabled: boolean;
  bankAccounts: IBankAccount[];
  qrisEnabled: boolean;
  qrisImageUrl: string | null;
  qrisMerchantName: string | null;
  updatedAt?: string;
}

// ── Pajak — tampilan saja, belum disimpan ke API ────────────────────────────
export type TaxPreset = "ppn-11" | "ppn-12" | "custom";
/** exclusive: pajak ditambahkan di atas harga; inclusive: harga sudah termasuk pajak. */
export type TaxMode = "exclusive" | "inclusive";

export interface ITaxSettings {
  enabled: boolean;
  preset: TaxPreset;
  name: string;
  rate: number;
  mode: TaxMode;
}

export const TAX_PRESETS: { id: TaxPreset; label: string; name: string; rate: number }[] = [
  { id: "ppn-11", label: "PPN 11% (tarif efektif umum)", name: "PPN", rate: 11 },
  { id: "ppn-12", label: "PPN 12% (barang/jasa mewah)", name: "PPN", rate: 12 },
  { id: "custom", label: "Atur sendiri", name: "Pajak", rate: 0 },
];

export const DEFAULT_TAX: ITaxSettings = {
  enabled: false,
  preset: "ppn-11",
  name: "PPN",
  rate: 11,
  mode: "exclusive",
};

/** Form shape: the API record plus the tax section, which is never sent. */
export interface IPaymentSettingsForm extends IPaymentSettings {
  tax: ITaxSettings;
}

export const EMPTY_BANK_ACCOUNT: IBankAccount = {
  bankName: "",
  accountNumber: "",
  accountHolder: "",
};
