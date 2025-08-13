import { useEffect } from "react";

import { Alert } from "react-native";

import { useFormContext } from "react-hook-form";

import { FaceTecFlow } from "@/components/facetec/FacetecFlow";

import  {Heading,  Paragraph  } from "@/components/typography";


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
        return () => {
            setGlobalError(false);
        };
    }, [setGlobalError]);

    return (
        <FaceTecFlow
            mode="enrollment"
            onComplete={handleComplete}
            onError={handleError}
            onLoadingChange={setGlobalLoading}
        />
    );
};
