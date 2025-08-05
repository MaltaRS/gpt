import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetDragIndicator,
    ActionsheetDragIndicatorWrapper,
    VStack,
    HStack,
    Pressable,
    Divider,
    Text,
    ButtonIcon,
    ButtonText,
    Spinner,
    Box,
    Textarea,
    TextareaInput,
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import { Colors } from "@/constants/Colors";

import Octicons from "@expo/vector-icons/Octicons";

type PaymentMediationProps = {
    userId: string;
    userName: string;
    isOpen: boolean;
    onClose: () => void;
    onRequest: (type: string, description: string) => void;
};

export const ReportUser = ({
    userId,
    userName,
    isOpen,
    onClose,
    onRequest,
}: PaymentMediationProps) => {
    const { t } = useTranslation();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [selectedOption, setSelectedOption] = useState<{ key: string, label: string, description: string } | null>(null);
    const [description, setDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const mediationOptions = [
        { 
            key: "block_payment", 
            label: t("payment.mediation.blockPayment", "Bloquear pagamento"),
            description: t("payment.mediation.blockPaymentDesc", "Solicitar bloqueio temporário de pagamentos")
        },
        { 
            key: "cancel_payment", 
            label: t("payment.mediation.cancelPayment", "Cancelar pagamento"),
            description: t("payment.mediation.cancelPaymentDesc", "Solicitar cancelamento de pagamento específico")
        },
        { 
            key: "payment_help", 
            label: t("payment.mediation.paymentHelp", "Ajuda com pagamento"),
            description: t("payment.mediation.paymentHelpDesc", "Obter suporte para problemas de pagamento")
        },
        { 
            key: "dispute_resolution", 
            label: t("payment.mediation.disputeResolution", "Resolução de disputa"),
            description: t("payment.mediation.disputeResolutionDesc", "Mediar conflito relacionado a pagamento")
        },
        { 
            key: "refund_request", 
            label: t("payment.mediation.refundRequest", "Solicitar reembolso"),
            description: t("payment.mediation.refundRequestDesc", "Solicitar devolução de valor pago")
        },
    ];

    const handleClose = () => {
        onClose();
        // Resetar estado após animação de fechamento
        setTimeout(() => {
            setStep(1);
            setSelectedOption(null);
            setDescription("");
            setIsSubmitting(false);
        }, 300);
    };

    const handleSelectOption = (option: typeof mediationOptions[0]) => {
        setSelectedOption(option);
        setStep(2);
    };

    const handleSubmitRequest = async () => {
        if (!selectedOption || description.trim().length === 0) return;
        
        setIsSubmitting(true);
        
        try {
            // Simular delay de envio
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Chamar função de callback com os dados
            onRequest(selectedOption.key, description.trim());
            
            // Ir para tela de sucesso
            setStep(3);
        } catch (error) {
            console.error('Erro ao enviar solicitação:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleGoBack = () => {
        setStep(1);
        setSelectedOption(null);
        setDescription("");
    };

    const getStepTitle = () => {
        switch (step) {
            case 1:
                return t("payment.mediation.title", "Mediação de Pagamento");
            case 2:
                return t("payment.mediation.details", "Detalhes da solicitação");
            case 3:
                return t("payment.mediation.success", "Solicitação enviada");
            default:
                return "";
        }
    };

    const getIconForOption = (key: string) => {
        switch (key) {
            case "block_payment":
                return "shield";
            case "cancel_payment":
                return "x-circle";
            case "payment_help":
                return "question";
            case "dispute_resolution":
                return "law";
            case "refund_request":
                return "reply";
            default:
                return "credit-card";
        }
    };

    return (
        <Actionsheet isOpen={isOpen} onClose={handleClose} zIndex={999}>
            <ActionsheetBackdrop backgroundColor="#0006" />
            <ActionsheetContent
                bgColor="#FFF"
                borderTopLeftRadius={18}
                borderTopRightRadius={18}
                px={0}
                pt={0}
                style={{
                    minHeight: step === 3 ? 400 : 380,
                    borderTopWidth: 0,
                    shadowColor: "#000",
                    shadowOpacity: 0.03,
                    elevation: 5,
                }}
            >
                <ActionsheetDragIndicatorWrapper>
                    <ActionsheetDragIndicator bgColor="#E5E5E5" />
                </ActionsheetDragIndicatorWrapper>

                {/* Header com título e botão X */}
                <HStack w="100%" justifyContent="space-between" alignItems="center" px={12} mt="$1">
                    {step === 2 ? (
                        <Pressable
                            onPress={handleGoBack}
                            hitSlop={12}
                            py={0}
                            px={0}
                            borderRadius={99}
                            overflow="hidden"
                            bg="$gray100"
                            alignItems="center"
                            justifyContent="center"
                            w={36}
                            h={36}
                        >
                            <Octicons name="arrow-left" size={20} color="#222" />
                        </Pressable>
                    ) : (
                        <Box w={36} />
                    )}
                    
                    <Text fontSize="$md" fontFamily="$Inter_600SemiBold" color="$gray800" textAlign="center" flex={1}>
                        {getStepTitle()}
                    </Text>
                    
                    {step === 3 ? (
                        <Box w={36} />
                    ) : (
                        <Pressable
                            onPress={handleClose}
                            hitSlop={12}
                            py={0}
                            px={0}
                            borderRadius={99}
                            overflow="hidden"
                            bg="$gray100"
                            alignItems="center"
                            justifyContent="center"
                            w={36}
                            h={36}
                        >
                            <Octicons name="x" size={22} color="#222" />
                        </Pressable>
                    )}
                </HStack>

                {/* ETAPA 1: Selecionar tipo de mediação */}
                {step === 1 && (
                    <VStack w="100%" px={0}>
                        <VStack gap="$4" px="$4" pt="$2" pb="$2">
                            <Text fontSize="$lg" fontFamily="Inter_600SemiBold" color="$gray800">
                                {t("payment.mediation.questionTitle", "Como podemos ajudar com seu pagamento?")}
                            </Text>
                            <Text fontSize="$sm" color="$gray600" fontFamily="Inter_400Regular">
                                {t(
                                    "payment.mediation.questionSubtitle",
                                    "Selecione o tipo de ajuda que você precisa. Nossa equipe irá analisar sua solicitação e entrar em contato."
                                )}
                            </Text>
                        </VStack>

                        {mediationOptions.map((option, i) => (
                            <Box key={option.key}>
                                <Pressable
                                    onPress={() => handleSelectOption(option)}
                                    bg="#FFF"
                                    w="100%"
                                    py={16}
                                    px={18}
                                    alignItems="flex-start"
                                    borderRadius={0}
                                    flexDirection="row"
                                    justifyContent="space-between"
                                    style={({ pressed }) => ({
                                        backgroundColor: pressed ? '#F8F9FA' : '#FFF',
                                    })}
                                >
                                    <HStack alignItems="center" flex={1} gap="$3">
                                        <Box
                                            bg="$blue50"
                                            borderRadius={20}
                                            alignItems="center"
                                            justifyContent="center"
                                            w={40}
                                            h={40}
                                        >
                                            <Octicons 
                                                name={getIconForOption(option.key) as any} 
                                                size={20} 
                                                color={Colors.primaryDefault} 
                                            />
                                        </Box>
                                        <VStack flex={1}>
                                            <Text fontSize="$md" color="$gray700" fontFamily="Inter_500Medium">
                                                {option.label}
                                            </Text>
                                            <Text fontSize="$xs" color="$gray500" fontFamily="Inter_400Regular" mt="$1">
                                                {option.description}
                                            </Text>
                                        </VStack>
                                    </HStack>
                                    <Octicons name="chevron-right" size={20} color={Colors.gray500} />
                                </Pressable>
                                {i !== mediationOptions.length - 1 && (
                                    <Divider />
                                )}
                            </Box>
                        ))}
                    </VStack>
                )}

                {/* ETAPA 2: Detalhes */}
                {step === 2 && selectedOption && (
                    <VStack w="100%" px={18} pt={3} gap="$4">
                        <HStack alignItems="center" gap="$3" mb={2} mt={16} >
                            <Box
                                bg="$blue50"
                                borderRadius={20}
                                alignItems="center"
                                justifyContent="center"
                                w={40}
                                h={40}
                            >
                                <Octicons 
                                    name={getIconForOption(selectedOption.key) as any} 
                                    size={20} 
                                    color={Colors.primaryDefault} 
                                />
                            </Box>
                            <VStack flex={1}>
                                <Text fontSize="$lg" color="$gray700" fontFamily="Inter_600SemiBold">
                                    {selectedOption.label}
                                </Text>
                                <Text fontSize="$sm" color="$gray500" fontFamily="Inter_400Regular">
                                    {selectedOption.description}
                                </Text>
                            </VStack>
                        </HStack>
                        
                        <Text fontSize={14} color="$gray600" mb={3}>
                            {t(
                                "payment.mediation.descriptionPrompt",
                                "Descreva detalhadamente sua situação para que possamos oferecer a melhor solução."
                            )}
                        </Text>
                        
                        <Textarea
                            size="md"
                            w="100%"
                            minH={100}
                            bg="$gray100"
                            borderRadius={10}
                            borderWidth={0}
                            py={2}
                            px={3}
                            mb={3}
                        >
                            <TextareaInput
                                value={description}
                                onChangeText={setDescription}
                                placeholder={t("payment.mediation.placeholder", "Descreva sua situação, valores envolvidos, datas relevantes...")}
                                role="textbox"
                                style={{
                                    color: "#222",
                                    fontSize: 16,
                                    backgroundColor: "transparent",
                                }}
                                maxLength={500}
                                autoFocus
                                multiline
                            />
                        </Textarea>
                        
                        <Text fontSize="$xs" color="$gray500" textAlign="right" mt={-2} mb={2}>
                            {description.length}/500
                        </Text>
                        
                        <Button
                            mt={1}
                            py={3}
                            px={2}
                            bgColor={description.trim().length > 0 ? Colors.primaryDefault : "#B2D4F7"}
                            onPress={handleSubmitRequest}
                            isDisabled={isSubmitting || description.trim().length === 0}
                            w="100%"
                        >
                            {isSubmitting ? (
                                <ButtonIcon>
                                    <Spinner color="#FFF" />
                                </ButtonIcon>
                            ) : (
                                <ButtonText
                                    fontFamily="$Inter_600SemiBold"
                                    size="md"
                                    color="#FFF"
                                >
                                    {t("payment.mediation.send", "Enviar solicitação")}
                                </ButtonText>
                            )}
                        </Button>
                    </VStack>
                )}

                {/* ETAPA 3: Tela de confirmação */}
                {step === 3 && (
                    <VStack w="100%" h={280} alignItems="center" justifyContent="center" px={6} py={8} gap="$4">
                        <Box
                            bg="#00a8ff25"
                            borderRadius={40}
                            alignItems="center"
                            justifyContent="center"
                            mb={4}
                            w={70}
                            h={70}
                        >
                            <Octicons name="check-circle" size={48} color={Colors.primaryDefault}  />
                        </Box>
                        <Text fontSize={19} fontWeight="bold" color="#222" mb={1} textAlign="center">
                            {t("payment.mediation.successTitle", "Solicitação enviada!")}
                        </Text>
                        <Text fontSize="$sm" color="$gray600" mb={3} textAlign="center" lineHeight={20}>
                            {t("payment.mediation.successMessage",
                                "Recebemos sua solicitação de mediação. Nossa equipe especializada irá analisar o caso e entrar em contato em até 24 horas."
                            )}
                        </Text>
                        <Button
                            mt={1}
                            py={3}
                            px={2}
                            onPress={handleClose}
                            w={190}
                        >
                            <ButtonText
                                fontFamily="$Inter_600SemiBold"
                                size="md"
                                color="#FFF"
                            >
                                {t("common.close", "Fechar")}
                            </ButtonText>
                        </Button>
                    </VStack>
                )}
            </ActionsheetContent>
        </Actionsheet>
    );
};

