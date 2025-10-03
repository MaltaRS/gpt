import { useState, useEffect } from "react";
import { Heading, Paragraph } from "@/components/typography";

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
import { useTranslation } from "react-i18next";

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

    const { t } = useTranslation();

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
            onError?.(faceTecError || t("faceTecFlow.errors.initSdk"));
        }
    }, [isInitialized, faceTecError, onError]);

    const handleStartValidation = () => {
        setValidationStatus({
            status: "processing",
            message: t("faceTecFlow.status.preparing"),
        });
        setIsProcessing(true);
        onLoadingChange?.(true);

        const callback = ({ success, error, data }: any) => {
            setIsProcessing(false);
            onLoadingChange?.(false);

            if (success) {
                setValidationStatus({
                    status: "success",
                    message: t("faceTecFlow.status.successMessage"),
                });
                setTimeout(() => {
                    onComplete(data);
                }, 1500);
            } else {
                const errorMessage =
                    error || t("faceTecFlow.errors.validationGeneric");
                setValidationStatus({
                    status: "error",
                    message: errorMessage,
                });

                console.log("errorMessage", errorMessage);
                onError?.(errorMessage);

                Alert.alert(
                    t("faceTecFlow.alerts.title"),
                    t("faceTecFlow.alerts.message"),
                    [{ text: t("common.ok") }],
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
                <Paragraph textAlign="center">
                    {t("faceTecFlow.loading.init")}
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
                    {t("faceTecFlow.errors.initTitle")}
                </Paragraph>
                <Text textAlign="center">
                    {t("faceTecFlow.errors.initBody")}
                </Text>
                <Paragraph textAlign="center" color="$gray600" size="sm">
                    Erro: {faceTecError}
                </Paragraph>
            </VStack>
        );
    }

    const defaultTitle =
        mode === "enrollment"
            ? t("faceTecFlow.titles.enrollment")
            : t("faceTecFlow.titles.authentication");
    const defaultDescription =
        mode === "enrollment"
            ? t("faceTecFlow.descriptions.enrollment")
            : t("faceTecFlow.descriptions.authentication");

    return (
        <VStack gap="$6" py="$4">
            <VStack alignItems="center" gap="$4">
                <Heading size="2xl" textAlign="center">
                    {title || defaultTitle}
                </Heading>
                <Paragraph textAlign="center">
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
                            t("faceTecFlow.status.ready")}
                        {validationStatus.status === "processing" &&
                            t("faceTecFlow.status.processing")}
                        {validationStatus.status === "success" &&
                            t("faceTecFlow.status.success")}
                        {validationStatus.status === "error" &&
                            t("faceTecFlow.status.error")}
                    </Paragraph>

                    {validationStatus.message && (
                        <Paragraph size="sm" textAlign="center" px="$4">
                            {validationStatus.message}
                        </Paragraph>
                    )}
                </VStack>
            </Box>

            <VStack gap="$3">
                <VStack gap="$2">
                    <Paragraph size="sm" weight="medium">
                        {t("faceTecFlow.instructions.title")}
                    </Paragraph>
                    <Paragraph size="sm" color="$gray600">
                        {t("faceTecFlow.instructions.centerFace")}
                    </Paragraph>
                    <Paragraph size="sm" color="$gray600">
                        {t("faceTecFlow.instructions.goodLight")}
                    </Paragraph>
                    <Paragraph size="sm" color="$gray600">
                        {t("faceTecFlow.instructions.followPrompts")}
                    </Paragraph>
                </VStack>
            </VStack>

            {validationStatus.status === "idle" && (
                <Button
                    onPress={handleStartValidation}
                    isDisabled={!isInitialized || isProcessing}
                    mt="$2"
                >
                    <ButtonIcon>
                        <Camera size={20} color="white" />
                    </ButtonIcon>
                    <ButtonText ml="$3" textAlign="center">
                        {t("faceTecFlow.cta.start")}
                    </ButtonText>
                </Button>
            )}

            {validationStatus.status === "processing" && (
                <Button
                    onPress={handleCancelValidation}
                    variant="outline"
                    mt="$2"
                >
                    <ButtonText color="#fff">{t("common.cancel")}</ButtonText>
                </Button>
            )}

            {validationStatus.status === "error" && (
                <HStack gap="$3">
                    <Button onPress={handleStartValidation} flex={1} >
                        <ButtonText>{t("faceTecFlow.cta.retry")}</ButtonText>
                    </Button>
                </HStack>
            )}
        </VStack>
    );
};
