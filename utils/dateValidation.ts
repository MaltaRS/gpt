import { differenceInYears, isMatch, isExists, parse } from "date-fns";

export type BirthDateValidation = {
    valid: boolean;
    error?: string;
};

export const validateBirthDate = (dateStr: string): BirthDateValidation => {
    if (!dateStr)
        return { valid: false, error: "A data de nascimento é obrigatória." };

    if (!isMatch(dateStr, "dd/MM/yyyy")) {
        return {
            valid: false,
            error: "Data de nascimento inválida.",
        };
    }

    const [dd, mm, yyyy] = dateStr.split("/");
    const day = Number(dd);
    const month = Number(mm);
    const year = Number(yyyy);

    if (!isExists(year, month - 1, day)) {
        return { valid: false, error: "Data de nascimento inválida." };
    }

    const birthDate = parse(dateStr, "dd/MM/yyyy", new Date());
    const today = new Date();

    if (birthDate > today) {
        return {
            valid: false,
            error: "Data de nascimento no futuro não é válida.",
        };
    }

    const age = differenceInYears(today, birthDate);

    if (age < 16)
        return { valid: false, error: "Você deve ter pelo menos 16 anos." };
    if (age > 102)
        return { valid: false, error: "Você deve ter menos de 102 anos." };

    return { valid: true };
};
