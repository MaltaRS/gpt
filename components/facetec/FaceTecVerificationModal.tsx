import React, { useState } from "react";
import {
    Modal,
    ModalBackdrop,
    ModalContent,
    ModalHeader,
    ModalCloseButton,
    ModalBody,
    ModalFooter,
    VStack,
    HStack,
    Text,
    Spinner,
    Icon,
    CloseIcon,
    ButtonText,
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import { useFaceTecActions } from "@/FaceTec/useFaceTecActions";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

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
                    if (success && data) {
                        onVerificationSuccess(data);
                        onClose();
                    } else {
                        onVerificationError(
                            error || "Falha na verificação facial",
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
                    color: Colors.primaryDefault,
                };
            case "processing":
                return {
                    icon: "verified",
                    title: "Processando...",
                    description: "Verificando sua identidade",
                    color: Colors.success600,
                };
            default:
                return {
                    icon: "security",
                    title: title,
                    description: description,
                    color: Colors.negative,
                };
        }
    };

    const stepContent = getStepContent();

    return (
        <Modal isOpen={isOpen} onClose={handleCancel} size="md">
            <ModalBackdrop bgColor="#00000030" />
            <ModalContent>
                <ModalHeader>
                    <VStack space="xs" flex={1}>
                        <HStack
                            justifyContent="space-between"
                            alignItems="center"
                        >
                            <Text fontSize="$lg" fontWeight="$bold">
                                Verificação FaceTec
                            </Text>
                            <ModalCloseButton onPress={handleCancel}>
                                <Icon as={CloseIcon} />
                            </ModalCloseButton>
                        </HStack>
                    </VStack>
                </ModalHeader>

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
                                    name={stepContent.icon as any}
                                    size={64}
                                    color={stepContent.color}
                                />
                            )}
                        </VStack>

                        <VStack space="sm" alignItems="center">
                            <Text
                                fontSize="$xl"
                                fontWeight="$semibold"
                                textAlign="center"
                            >
                                {stepContent.title}
                            </Text>
                            <Text
                                fontSize="$sm"
                                color="$textLight600"
                                textAlign="center"
                                px="$4"
                            >
                                {stepContent.description}
                            </Text>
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
                                    fontSize="$sm"
                                    color="$error600"
                                    textAlign="center"
                                >
                                    {faceTecError}
                                </Text>
                            </VStack>
                        )}

                        {verificationStep === "ready" && (
                            <VStack
                                space="xs"
                                bg="$blue50"
                                p="$3"
                                rounded="$md"
                            >
                                <Text
                                    fontSize="$sm"
                                    fontWeight="$medium"
                                    color="$blue800"
                                >
                                    Instruções:
                                </Text>
                                <Text fontSize="$xs" color="$blue700">
                                    • Posicione seu rosto no centro da câmera
                                </Text>
                                <Text fontSize="$xs" color="$blue700">
                                    • Mantenha-se em local bem iluminado
                                </Text>
                                <Text fontSize="$xs" color="$blue700">
                                    • Remova óculos escuros ou máscaras
                                </Text>
                            </VStack>
                        )}
                    </VStack>
                </ModalBody>

                <ModalFooter>
                    <VStack space="sm" flex={1}>
                        {verificationStep === "ready" && (
                            <HStack space="sm" flex={1}>
                                <Button
                                    variant="outline"
                                    flex={1}
                                    onPress={handleCancel}
                                    disabled={isVerifying}
                                ></Button>
                                <Button
                                    flex={1}
                                    onPress={handleStartVerification}
                                    disabled={
                                        !isInitialized ||
                                        faceTecLoading ||
                                        isVerifying
                                    }
                                ></Button>
                            </HStack>
                        )}

                        {verificationStep !== "ready" && (
                            <Button
                                variant="outline"
                                onPress={handleCancel}
                                disabled={verificationStep === "processing"}
                            >
                                <ButtonText>Cancelar Verificação</ButtonText>
                            </Button>
                        )}
                    </VStack>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};
