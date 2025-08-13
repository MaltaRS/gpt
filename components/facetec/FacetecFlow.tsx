import { useState, useEffect } from "react";
import  {Heading,  Paragraph  } from "@/components/typography";

import { Alert } from "react-native";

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

interface FaceTecFlowProps {
    mode: "enrollment" | "authentication";
    onComplete: (result?: any) => void;
    onError?: (error: string) => void;
    onLoadingChange?: (isLoading: boolean) => void;
    title?: string;
    description?: string;
}

export const FaceTecFlow = ({
    mode,
    onComplete,
    onError,
    onLoadingChange,
    title,
    description,
}: FaceTecFlowProps) => {
    const {
        isInitialized,
        isLoading: faceTecLoading,
        error: faceTecError,
        startEnrollment,
        startVerification,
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
        if ((!isInitialized || faceTecError) && !faceTecLoading) {
            onError?.(faceTecError || "Falha ao inicializar o FaceTec SDK.");
        }
    }, [isInitialized, faceTecError, onError]);

    const handleStartValidation = () => {
        setValidationStatus({
            status: "processing",
            message: "Preparando validação facial...",
        });
        setIsProcessing(true);
        onLoadingChange?.(true);

        const callback = ({ success, error, data }: any) => {
            setIsProcessing(false);
            onLoadingChange?.(false);

            if (success) {
                setValidationStatus({
                    status: "success",
                    message: "Validação concluída com sucesso!",
                });
                setTimeout(() => {
                    onComplete(data);
                }, 1500);
            } else {
                const errorMessage =
                    error || "Erro na validação. Tente novamente.";
                setValidationStatus({
                    status: "error",
                    message: errorMessage,
                });

                console.log("errorMessage", errorMessage);
                onError?.(errorMessage);

                Alert.alert(
                    "Erro na Validação",
                    "Não foi possível completar a validação. Tente novamente.",
                    [{ text: "OK" }],
                );
            }
        };

        if (mode === "enrollment") {
            startEnrollment(callback);
        } else {
            startVerification(callback);
        }
    };

    const handleCancelValidation = () => {
        cancelFaceScan();
        setIsProcessing(false);
        onLoadingChange?.(false);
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
                <Paragraph textAlign="center" >
                    Inicializando sistema de validação facial...
                </Paragraph>
            </VStack>
        );
    }

    if (faceTecError) {
        return (
            <VStack alignItems="center" gap="$4" py="$8">
                <AlertCircle size={48} color="#EF4444" />
                <Paragraph
                    textAlign="center"
                    color="$red600"
                    size="$lg"
                    weight="semibold"
                >
                    Erro na Inicialização
                </Paragraph>
                <Text textAlign="center" >
                    Não foi possível inicializar o sistema de validação facial.
                    Verifique sua conexão e tente novamente.
                </Text>
                <Paragraph textAlign="center" color="$gray600" size="sm">
                    Erro: {faceTecError}
                </Paragraph>
            </VStack>
        );
    }

    const defaultTitle =
        mode === "enrollment"
            ? "Validação Facial"
            : "Verificação de Identidade";
    const defaultDescription =
        mode === "enrollment"
            ? "Para conta profissional, precisamos validar sua identidade através do reconhecimento facial."
            : "Para continuar, precisamos verificar sua identidade com o reconhecimento facial.";

    return (
        <VStack gap="$6" py="$4">
            <VStack alignItems="center" gap="$4">
                <Heading
                    size="2xl"
                    textAlign="center"
                >
                    {title || defaultTitle}
                </Heading>
                <Paragraph
                    textAlign="center"
        
                >
                    {description || defaultDescription}
                </Paragraph>
            </VStack>

            <Box
                borderRadius={24}
                borderWidth={8}
                borderColor="$gray200"
                bg="$gray50"
                p="$6"
                alignItems="center"
                gap="$4"
            >
                {getStatusIcon()}

                <VStack alignItems="center" gap="$2">
                    <Paragraph
                        size="lg"
                        weight="semibold"
                        textAlign="center"
                        color={getStatusColor()}
                    >
                        {validationStatus.status === "idle" &&
                            "Pronto para Verificação"}
                        {validationStatus.status === "processing" &&
                            "Processando..."}
                        {validationStatus.status === "success" &&
                            "Verificação Concluída"}
                        {validationStatus.status === "error" &&
                            "Erro na Verificação"}
                    </Paragraph>

                    {validationStatus.message && (
                        <Paragraph
                            size="sm"
                            textAlign="center"
                            px="$4"
                        >
                            {validationStatus.message}
                        </Paragraph>
                    )}
                </VStack>
            </Box>

            <VStack gap="$3">
                <VStack gap="$2">
                    <Paragraph size="sm" weight="medium" >
                        📱 Instruções:
                    </Paragraph>
                    <Paragraph size="sm" color="$gray600">
                        • Posicione seu rosto centralizado na tela
                    </Paragraph>
                    <Paragraph size="sm" color="$gray600">
                        • Mantenha boa iluminação no ambiente
                    </Paragraph>
                    <Paragraph size="sm" color="$gray600">
                        • Siga as instruções na tela durante o processo
                    </Paragraph>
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
                    <ButtonText ml="$3" textAlign="center">
                        Iniciar Verificação
                    </ButtonText>
                </Button>
            )}

            {validationStatus.status === "processing" && (
                <Button
                    onPress={handleCancelValidation}
                    variant="outline"
                    size="lg"
                    mt="$2"
                >
                    <ButtonText color="#fff">Cancelar</ButtonText>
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
