import { Alert } from "react-native";

import { useState, useEffect } from "react";

import {
    VStack,
    Text,
    HStack,
    Spinner,
    Box,
    ButtonIcon,
    ButtonText,
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import { useFaceTecActions } from "@/FaceTec/useFaceTecActions";
import { CheckCircle, AlertCircle, Camera } from "lucide-react-native";
import { useFormContext } from "react-hook-form";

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

    const {
        isInitialized,
        isLoading: faceTecLoading,
        error: faceTecError,
        startEnrollment,
        cancelFaceScan,
    } = useFaceTecActions();

    const [validationStatus, setValidationStatus] = useState<{
        status: "idle" | "processing" | "success" | "error";
        message: string;
    }>({
        status: "idle",
        message: "",
    });

    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        setGlobalError(!isInitialized || !!faceTecError);
    }, [isInitialized, faceTecError, setGlobalError]);

    const handleStartValidation = () => {
        setValidationStatus({
            status: "processing",
            message: "Preparando validação facial...",
        });
        setIsProcessing(true);
        setGlobalLoading(true);

        startEnrollment(({ success, error }) => {
            setIsProcessing(false);
            setGlobalLoading(false);

            if (success) {
                setValidationStatus({
                    status: "success",
                    message: "Validação facial concluída com sucesso!",
                });
                // Marcar a validação como completa no formulário
                setValue("faceValidation", true);
                // Pequeno delay para mostrar o sucesso antes de continuar
                setTimeout(() => {
                    onValidationComplete();
                }, 1500);
            } else {
                setValidationStatus({
                    status: "error",
                    message:
                        error || "Erro na validação facial. Tente novamente.",
                });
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
            }
        });
    };

    const handleCancelValidation = () => {
        cancelFaceScan();
        setIsProcessing(false);
        setGlobalLoading(false);
        setValidationStatus({
            status: "idle",
            message: "",
        });
    };

    const getStatusIcon = () => {
        switch (validationStatus.status) {
            case "processing":
                return <Spinner size="large" color="$primaryDefault" />;
            case "success":
                return <CheckCircle size={48} color="#10B981" />;
            case "error":
                return <AlertCircle size={48} color="#EF4444" />;
            default:
                return <Camera size={48} color="#6B7280" />;
        }
    };

    const getStatusColor = () => {
        switch (validationStatus.status) {
            case "success":
                return "$green600";
            case "error":
                return "$red600";
            case "processing":
                return "$primaryDefault";
            default:
                return "$gray600";
        }
    };

    if (faceTecLoading) {
        return (
            <VStack alignItems="center" gap="$4" py="$8">
                <Spinner size="large" />
                <Text textAlign="center" color="$gray600">
                    Inicializando sistema de validação facial...
                </Text>
            </VStack>
        );
    }

    if (faceTecError) {
        return (
            <VStack alignItems="center" gap="$4" py="$8">
                <AlertCircle size={48} color="#EF4444" />
                <Text
                    textAlign="center"
                    color="$red600"
                    fontSize="$lg"
                    fontWeight="$semibold"
                >
                    Erro na Inicialização
                </Text>
                <Text textAlign="center" color="$gray600">
                    Não foi possível inicializar o sistema de validação facial.
                    Verifique sua conexão e tente novamente.
                </Text>
                <Text textAlign="center" color="$gray500" fontSize="$sm">
                    Erro: {faceTecError}
                </Text>
            </VStack>
        );
    }

    return (
        <VStack gap="$6" py="$4">
            <VStack alignItems="center" gap="$4">
                <Text
                    fontSize="$2xl"
                    fontWeight="$bold"
                    textAlign="center"
                    color="$gray900"
                >
                    Validação Facial
                </Text>
                <Text
                    fontSize="$md"
                    textAlign="center"
                    color="$gray600"
                    lineHeight="$md"
                >
                    Para conta profissional, precisamos validar sua identidade
                    através do reconhecimento facial.
                </Text>
            </VStack>

            <Box
                borderRadius="$2xl"
                borderWidth="$2"
                borderColor="$gray200"
                bg="$gray50"
                p="$6"
                alignItems="center"
                gap="$4"
            >
                {getStatusIcon()}

                <VStack alignItems="center" gap="$2">
                    <Text
                        fontSize="$lg"
                        fontWeight="$semibold"
                        textAlign="center"
                        color={getStatusColor()}
                    >
                        {validationStatus.status === "idle" &&
                            "Pronto para Validação"}
                        {validationStatus.status === "processing" &&
                            "Validando..."}
                        {validationStatus.status === "success" &&
                            "Validação Concluída"}
                        {validationStatus.status === "error" &&
                            "Erro na Validação"}
                    </Text>

                    {validationStatus.message && (
                        <Text
                            fontSize="$sm"
                            textAlign="center"
                            color="$gray600"
                            px="$4"
                        >
                            {validationStatus.message}
                        </Text>
                    )}
                </VStack>
            </Box>

            <VStack gap="$3">
                <VStack gap="$2">
                    <Text fontSize="$sm" fontWeight="$medium" color="$gray800">
                        📱 Instruções:
                    </Text>
                    <Text fontSize="$sm" color="$gray600">
                        • Posicione seu rosto centralizado na tela
                    </Text>
                    <Text fontSize="$sm" color="$gray600">
                        • Mantenha boa iluminação no ambiente
                    </Text>
                    <Text fontSize="$sm" color="$gray600">
                        • Siga as instruções na tela durante o processo
                    </Text>
                </VStack>
            </VStack>

            {validationStatus.status === "idle" && (
                <Button
                    onPress={handleStartValidation}
                    isDisabled={!isInitialized || isProcessing}
                    size="lg"
                    mt="$2"
                >
                    <ButtonIcon>
                        <Camera size={20} color="white" />
                    </ButtonIcon>
                    <ButtonText ml="$2">Iniciar Validação Facial</ButtonText>
                </Button>
            )}

            {validationStatus.status === "processing" && (
                <Button
                    onPress={handleCancelValidation}
                    variant="outline"
                    size="lg"
                    mt="$2"
                >
                    <ButtonText>Cancelar</ButtonText>
                </Button>
            )}

            {validationStatus.status === "error" && (
                <HStack gap="$3">
                    <Button onPress={handleStartValidation} flex={1} size="lg">
                        <ButtonText>Tentar Novamente</ButtonText>
                    </Button>
                </HStack>
            )}
        </VStack>
    );
};
