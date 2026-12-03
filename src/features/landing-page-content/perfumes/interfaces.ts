export interface IPerfume {
    id: string;
    categoryId: string;
    name: string;
    nameEn: string;
    sortOrder: number;
    category?: ICategory;
    isActive: boolean;
    /** POS perfume whose name and availability this perfume follows; null = managed by hand. */
    posPerfumeId?: string | null;
    /** Whether the linked POS perfume is active; null when not linked. */
    posIsActive?: boolean | null;
    createdAt: string;
    updatedAt: string;
}

export interface ICategory {
    id: string;
    name: string;
    nameEn: string;
}

/** Shown on the website: active here and not switched off in the POS. */
export const isShownOnWebsite = (p: Pick<IPerfume, "isActive" | "posIsActive">) =>
    p.isActive && p.posIsActive !== false;
