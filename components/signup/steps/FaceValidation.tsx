import { useEffect } from "react";

import { Alert } from "react-native";

import { useFormContext } from "react-hook-form";

import { FaceTecFlow } from "@/components/facetec/FacetecFlow";
import { useAuth } from "@/Context/AuthProvider";

interface StepFaceValidationProps {
    onValidationComplete: () => void;
    setGlobalLoading: (loading: boolean) => void;
    setGlobalError: (error: boolean) => void;
}

export const StepFaceValidation = ({
    onValidationComplete,
    setGlobalLoading,
    setGlobalError,
}: StepFaceValidationProps) => {
    const { setValue } = useFormContext();
    const { user } = useAuth();

    const handleComplete = () => {
        setValue("faceValidation", true);
        onValidationComplete();
    };

    const handleError = (error: string) => {
        setGlobalError(true);

        Alert.alert(
            "Erro na Validação",
            "Não foi possível completar a validação facial. Tente novamente.",
            [
                {
                    text: "OK",
                    onPress: () => setGlobalError(false),
                },
            ],
        );
    };

    useEffect(() => {
        setGlobalError(false);

        // Se o usuário já tem validação facial, completar automaticamente
        if (user?.hasEnrollment) {
            setValue("faceValidation", true);
            onValidationComplete();
        }

        return () => {
            setGlobalError(false);
        };
    }, [setGlobalError, user?.hasEnrollment, setValue, onValidationComplete]);

    // Se já tem validação facial, não mostrar o FaceTec
    if (user?.hasEnrollment) {
        return null;
    }

    return (
        <FaceTecFlow
            mode="enrollment"
            onComplete={handleComplete}
            onError={handleError}
            onLoadingChange={setGlobalLoading}
        />
    );
};
