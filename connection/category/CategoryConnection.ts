import api from "@/utils/api";

export interface SubcategoryMetadata {
    maleSuffix?: boolean;
    femaleSuffix?: boolean;
}

export interface Subcategory {
    id: number;
    name: string;
    categoryId: number;
    createdAt: string;
    updatedAt: string;
    metadata?: SubcategoryMetadata;
}

export interface Category {
    id: number;
    name: string;
    createdAt: string;
    updatedAt: string;
    subcategories: Subcategory[];
}

export const fetchCategories = async (): Promise<Category[]> => {
    const { data } = await api.get<Category[]>("/categories");
    return data;
};
