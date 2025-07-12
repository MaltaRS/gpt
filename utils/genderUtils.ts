import { SubcategoryMetadata } from "@/connection/category/CategoryConnection";

/**
 * Aplica sufixos de gênero às subcategorias baseado no metadata e gênero do usuário
 * @param subcategoryName - Nome da subcategoria
 * @param gender - Gênero do usuário ("MALE" | "FEMALE")
 * @param metadata - Metadata da subcategoria contendo maleSuffix e femaleSuffix
 * @returns Subcategoria com sufixo apropriado
 */
export const applyGenderSuffix = (
    subcategoryName: string,
    gender: "MALE" | "FEMALE",
    metadata?: SubcategoryMetadata,
): string => {
    // Se não há metadata, retorna o nome original
    if (!metadata) {
        return subcategoryName;
    }

    const shouldApplyMaleSuffix =
        gender === "MALE" && metadata.maleSuffix === true;
    const shouldApplyFemaleSuffix =
        gender === "FEMALE" && metadata.femaleSuffix === true;

    if (shouldApplyMaleSuffix) {
        // Se já termina com 'o', mantém como está
        if (subcategoryName.endsWith("o")) {
            return subcategoryName;
        }
        // Remove 'a' final se existir e adiciona 'o'
        const baseName = subcategoryName.endsWith("a")
            ? subcategoryName.slice(0, -1)
            : subcategoryName;
        return `${baseName}o`;
    }

    if (shouldApplyFemaleSuffix) {
        // Se já termina com 'a', mantém como está
        if (subcategoryName.endsWith("a")) {
            return subcategoryName;
        }
        // Remove 'o' final se existir e adiciona 'a'
        const baseName = subcategoryName.endsWith("o")
            ? subcategoryName.slice(0, -1)
            : subcategoryName;
        return `${baseName}a`;
    }

    // Se não deve aplicar sufixo, retorna o nome original
    return subcategoryName;
};
