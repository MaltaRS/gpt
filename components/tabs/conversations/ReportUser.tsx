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

type ReportUserProps = {
    reportedId: string;
    reportedName: string;
    isOpen: boolean;
    onClose: () => void;
    onReport: (reason: string, description: string) => void;
};

export const ReportUser = ({
    reportedId,
    reportedName,
    isOpen,
    onClose,
    onReport,
}: ReportUserProps) => {
    const { t } = useTranslation();
    const [step, setStep] = useState<1 | 2 | 3>(1);
    const [selectedReason, setSelectedReason] = useState<{ key: string, label: string, description: string } | null>(null);
    const [description, setDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const reportOptions = [
        { 
            key: "abuse", 
            label: t("report.reasons.abuse", "Abuso ou assédio"),
            description: t("report.reasons.abuseDesc", "Comportamento ofensivo ou intimidação")
        },
        { 
            key: "fraud", 
            label: t("report.reasons.fraud", "Fraude ou golpe"),
            description: t("report.reasons.fraudDesc", "Tentativa de enganar ou aplicar golpes")
        },
        { 
            key: "spam", 
            label: t("report.reasons.spam", "Spam ou publicidade"),
            description: t("report.reasons.spamDesc", "Mensagens indesejadas ou propaganda")
        },
        { 
            key: "inappropriate_content", 
            label: t("report.reasons.inappropriateContent", "Conteúdo impróprio"),
            description: t("report.reasons.inappropriateContentDesc", "Conteúdo ofensivo ou inadequado")
        },
        { 
            key: "other", 
            label: t("report.reasons.other", "Outro motivo"),
            description: t("report.reasons.otherDesc", "Outros problemas não listados acima")
        },
    ];

    const handleClose = () => {
        onClose();
        // Resetar estado após animação de fechamento
        setTimeout(() => {
            setStep(1);
            setSelectedReason(null);
            setDescription("");
            setIsSubmitting(false);
        }, 300);
    };

    const handleSelectReason = (reason: typeof reportOptions[0]) => {
        setSelectedReason(reason);
        setStep(2);
    };

    const handleSubmitReport = async () => {
        if (!selectedReason || description.trim().length === 0) return;
        
        setIsSubmitting(true);
        
        try {
            // Simular delay de envio mais realista
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Chamar função de callback com os dados
            onReport(selectedReason.key, description.trim());
            
            // Ir para tela de sucesso
            setStep(3);
        } catch (error) {
            console.error('Erro ao enviar denúncia:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Função para voltar do step 2 para step 1
    const handleGoBack = () => {
        setStep(1);
        setSelectedReason(null);
        setDescription("");
    };

    const getIconForReason = (key: string) => {
        switch (key) {
            case "abuse":
                return "alert";
            case "fraud":
                return "shield-x";
            case "spam":
                return "mail";
            case "inappropriate_content":
                return "eye-closed";
            case "other":
                return "report";
            default:
                return "alert";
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
                    minHeight: step === 3 ? 400 : 380, // Altura dinâmica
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
                    {/* Botão de voltar no step 2 */}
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
                        {step === 1
                            ? t("report.title", "Denunciar")
                            : step === 2
                                ? t("report.details", "Detalhes da denúncia")
                                : t("report.success", "Denúncia enviada")}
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

                {/* ETAPA 1: Selecionar motivo */}
                {step === 1 && (
                    <VStack w="100%" px={0}>
                        <VStack gap="$4" px="$4" pt="$2" pb="$2">
                            <Text fontSize="$lg" fontFamily="Inter_600SemiBold" color="$gray800">
                                {t("report.reasonTitle", `Por que você está denunciando ${reportedName}?`)}
                            </Text>
                            <Text fontSize="$sm" color="$gray600" fontFamily="Inter_400Regular">
                                {t(
                                    "report.reasonSubtitle",
                                    "Sua denúncia é muito importante para manter nosso app seguro e agradável de usar. Ela é totalmente anônima."
                                )}
                            </Text>
                        </VStack>

                        {reportOptions.map((option, i) => (
                            <Box key={option.key}>
                                <Pressable
                                    onPress={() => handleSelectReason(option)}
                                    bg="#FFF"
                                    w="100%"
                                    py={16}
                                    px={18}
                                    alignItems="flex-start"
                                    borderRadius={0}
                                    flexDirection="row"
                                    justifyContent="space-between"
                                    // Melhor feedback visual
                                    style={({ pressed }) => ({
                                        backgroundColor: pressed ? '#F8F9FA' : '#FFF',
                                    })}
                                >
                                    <HStack alignItems="center" flex={1} gap="$3">
                                        <Box
                                            bg="$red50"
                                            borderRadius={20}
                                            alignItems="center"
                                            justifyContent="center"
                                            w={40}
                                            h={40}
                                        >
                                            <Octicons 
                                                name={getIconForReason(option.key) as any} 
                                                size={20} 
                                                color="#DC2626" 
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
                                {i !== reportOptions.length - 1 && (
                                    <Divider />
                                )}
                            </Box>
                        ))}
                    </VStack>
                )}

                {/* ETAPA 2: Detalhes */}
                {step === 2 && selectedReason && (
                    <VStack w="100%" px={18} pt={3} gap="$4">
                        <HStack alignItems="center" gap="$3" mb={2} mt={16}>
                            <Box
                                bg="$red50"
                                borderRadius={20}
                                alignItems="center"
                                justifyContent="center"
                                w={40}
                                h={40}
                            >
                                <Octicons 
                                    name={getIconForReason(selectedReason.key) as any} 
                                    size={20} 
                                    color="#DC2626" 
                                />
                            </Box>
                            <VStack flex={1}>
                                <Text fontSize="$lg" color="$gray700" fontFamily="Inter_600SemiBold">
                                    {selectedReason.label}
                                </Text>
                                <Text fontSize="$sm" color="$gray500" fontFamily="Inter_400Regular">
                                    {selectedReason.description}
                                </Text>
                            </VStack>
                        </HStack>
                        
                        <Text fontSize={14} color="$gray600" mb={3}>
                            {t(
                                "report.description",
                                "Por favor, descreva o ocorrido. Assim podemos analisar melhor a denúncia."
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
                                placeholder={t("report.placeholder", "Descreva o que aconteceu, quando ocorreu, contexto...")}
                                role="textbox"
                                style={{
                                    color: "#222",
                                    fontSize: 16,
                                    backgroundColor: "transparent",
                                }}
                                maxLength={400}
                                autoFocus
                                multiline
                            />
                        </Textarea>
                        
                        {/* Contador de caracteres */}
                        <Text fontSize="$xs" color="$gray500" textAlign="right" mt={-2} mb={2}>
                            {description.length}/400
                        </Text>
                        
                        <Button
                            mt={1}
                            py={3}
                            px={2}
                            bgColor={description.trim().length > 0 ? Colors.primaryDefault : "#B2D4F7"}
                            onPress={handleSubmitReport}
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
                                    {t("report.send", "Enviar denúncia")}
                                </ButtonText>
                            )}
                        </Button>
                    </VStack>
                )}

                {/* ETAPA 3: Tela de agradecimento */}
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
                            {t("report.thanksTitle", "Obrigado pela denúncia!")}
                        </Text>
                        <Text fontSize="$sm" color="$gray600" mb={3} textAlign="center" lineHeight={20}>
                            {t("report.thanksMessage",
                                "Recebemos sua denúncia. Nossa equipe vai analisar o caso e tomar as medidas necessárias. Se precisar de mais suporte, fale conosco."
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

