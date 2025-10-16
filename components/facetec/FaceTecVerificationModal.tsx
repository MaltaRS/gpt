import React, { useState } from "react";
import {
    Modal,
    ModalBackdrop,
    ModalContent,
    ModalBody,
    ModalFooter,
    VStack,
    HStack,
    Text,
    Spinner,
    ButtonText,
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import { useFaceTecActions } from "@/FaceTec/useFaceTecActions";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { Description, Title } from "../typography";

interface FaceTecVerificationModalProps {
    isOpen: boolean;
    onClose: () => void;
    onVerificationSuccess: (verificationData: any) => void;
    onVerificationError: (error: string) => void;
    title?: string;
    description?: string;
}

export const FaceTecVerificationModal: React.FC<
    FaceTecVerificationModalProps
> = ({
    isOpen,
    onClose,
    onVerificationSuccess,
    onVerificationError,
    title = "Verificação de Identidade",
    description = "Para garantir a segurança, precisamos verificar sua identidade antes de enviar esta resposta obrigatória.",
}) => {
    const {
        isInitialized,
        isLoading: faceTecLoading,
        error: faceTecError,
        startVerification,
    } = useFaceTecActions();

    const [isVerifying, setIsVerifying] = useState(false);
    const [verificationStep, setVerificationStep] = useState<
        "ready" | "scanning" | "processing"
    >("ready");

    // Helpers
    const toText = (val: unknown) =>
        typeof val === "string" ? val : ((val as any)?.message ?? String(val));

    const COLOR_READY = (Colors as any)?.error600 ?? "$red600";
    const COLOR_SCANNING = (Colors as any)?.primaryDefault ?? "$darkBlue400";
    const COLOR_PROCESSING = (Colors as any)?.success600 ?? "$green600";

    const handleStartVerification = async () => {
        if (!isInitialized) {
            onVerificationError("FaceTec não está inicializado");
            return;
        }

        try {
            setIsVerifying(true);
            setVerificationStep("scanning");

            await startVerification(({ success, error, data }: any) => {
                setVerificationStep("processing");

                setTimeout(() => {
                    if (success) {
                        onVerificationSuccess(data);
                        onClose();
                    } else {
                        onVerificationError(
                            toText(error) || "Falha na verificação facial",
                        );
                    }
                    setIsVerifying(false);
                    setVerificationStep("ready");
                }, 1000);
            });
        } catch (error) {
            setIsVerifying(false);
            setVerificationStep("ready");
            onVerificationError("Erro ao iniciar verificação facial");
        }
    };

    const handleCancel = () => {
        setIsVerifying(false);
        setVerificationStep("ready");
        onClose();
    };

    const getStepContent = () => {
        switch (verificationStep) {
            case "scanning":
                return {
                    icon: "face-retouching-natural",
                    title: "Escaneando...",
                    description: "Mantenha seu rosto centralizado na câmera",
                    color: COLOR_SCANNING,
                };
            case "processing":
                return {
                    icon: "verified",
                    title: "Processando...",
                    description: "Verificando sua identidade",
                    color: COLOR_PROCESSING,
                };
            default:
                return {
                    icon: "security",
                    title,
                    description,
                    color: COLOR_READY,
                };
        }
    };

    const stepContent = getStepContent();

    return (
        <Modal isOpen={isOpen} onClose={handleCancel} size="md">
            <ModalBackdrop bgColor="$black" />
            <ModalContent bgColor="$surface" >
                <ModalBody>
                    <VStack space="lg" alignItems="center" py="$4">
                        <VStack alignItems="center" space="md">
                            {isVerifying ? (
                                <Spinner
                                    size="large"
                                    color={stepContent.color}
                                />
                            ) : (
                                <MaterialIcons
                                    // @ts-ignore — nomes de ícones são verificados em runtime
                                    name={stepContent.icon}
                                    size={64}
                                    color={stepContent.color}
                                />
                            )}
                        </VStack>

                        <VStack space="sm" alignItems="center">
                            <Title size="xl" textAlign="center">
                                {toText(stepContent.title)}
                            </Title>
                            <Description
                                size="sm"
                                textAlign="center"
                                px="$4"
                            >
                                {toText(stepContent.description)}
                            </Description>
                        </VStack>

                        {faceTecError && (
                            <VStack
                                bg="$error50"
                                p="$3"
                                rounded="$md"
                                borderWidth={1}
                                borderColor="$error200"
                            >
                                <Text
                                    size="sm"
                                    color="$error600"
                                    textAlign="center"
                                >
                                    {toText(faceTecError)}
                                </Text>
                            </VStack>
                        )}

                        {verificationStep === "ready" && (
                            <VStack
                                space="xs"
                                bg="$background200"
                                p="$3"
                                rounded="$md"
                            >
                                <Title size="sm" color="$primaryDefault">
                                    Instruções:
                                </Title>
                                <Description size="xs" >
                                    • Posicione seu rosto no centro da câmera
                                </Description>
                                <Description size="xs" >
                                    • Mantenha-se em local bem iluminado
                                </Description>
                                <Description size="xs" >
                                    • Remova óculos escuros ou máscaras
                                </Description>
                            </VStack>
                        )}
                    </VStack>
                </ModalBody>

                <ModalFooter mb="$12">
                    <VStack space="sm" flex={1}>
                        {verificationStep === "ready" && (
                            <HStack space="sm" flex={1}>
                                <Button
                                    bg="$background200"
                                    flex={1}
                                    onPress={handleCancel}
                                    disabled={isVerifying}
                                >
                                    <ButtonText color="$white">
                                        Cancelar
                                    </ButtonText>
                                </Button>
                                <Button
                                    flex={1}
                                    onPress={handleStartVerification}
                                    disabled={
                                        !isInitialized ||
                                        faceTecLoading ||
                                        isVerifying
                                    }
                                >
                                    <ButtonText color="$white">
                                        Verificar
                                    </ButtonText>
                                </Button>
                            </HStack>
                        )}
                    </VStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};
