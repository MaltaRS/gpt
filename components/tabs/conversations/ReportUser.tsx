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
    const [selectedReason, setSelectedReason] = useState<{ key: string, label: string } | null>(null);
    const [description, setDescription] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const reportOptions = [
        { key: "abuse", label: t("report.reasons.abuse", "Abuso ou assédio") },
        { key: "fraud", label: t("report.reasons.fraud", "Fraude ou golpe") },
        { key: "spam", label: t("report.reasons.spam", "Spam ou publicidade") },
        { key: "inappropriate_content", label: t("report.reasons.inappropriateContent", "Conteúdo impróprio") },
        { key: "other", label: t("report.reasons.other", "Outro motivo") },
    ];

    const handleClose = () => {
        onClose();
        setTimeout(() => {
            setStep(1);
            setSelectedReason(null);
            setDescription("");
            setIsSubmitting(false);
        }, 200);
    };

    const handleSelectReason = (reason: typeof reportOptions[0]) => {
        setSelectedReason(reason);
        setStep(2);
    };

    const handleSubmitReport = () => {
        if (!selectedReason || description.trim().length === 0) return;
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            onReport(selectedReason.key, description.trim());
            setStep(3);
        }, 900);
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
                    minHeight: 330,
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
                    <Box w={36} /> 
                    <Text fontSize="$md" fontFamily="$Inter_600SemiBold" color="$gray800" textAlign="center" flex={1}>
                        {step === 1
                            ? t("report.title", "Denunciar")
                            : step === 2
                                ? t("report.details", "Detalhes da denúncia")
                                : ""}
                    </Text>
                    {step === 3 ? (
                        <Box w={42} />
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
                            <Text fontSize="$lg" fontFamily="Inter_600SemiBold" color="$gray700">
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
                                    activeOpacity={0.65}
                                >
                                    <Text fontSize="$md" color="$gray700" fontFamily="Inter_400Regular">
                                        {option.label}
                                    </Text>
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
                        <Text fontSize="$lg" color="$gray700" fontFamily="Inter_600SemiBold" mb={1} mt={1}>
                           Motivo: {selectedReason.label}
                        </Text>
                        <Text fontSize={14} color="$gray600" mb={3}>
                            {t(
                                "report.description",
                                "Por favor, descreva o ocorrido. Assim podemos analisar melhor a denúncia."
                            )}
                        </Text>
                        <Textarea
                            size="md"
                            w="100%"
                            minH={80}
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
                                placeholder={t("report.placeholder", "Digite aqui...")}
                                role="textbox"
                                style={{
                                    color: "#222",
                                    fontSize: 16,
                                    backgroundColor: "transparent",
                                }}
                                maxLength={250}
                                autoFocus
                            />
                        </Textarea>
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
                    <VStack w="100%" h={240} alignItems="center" justifyContent="center" px={6} py={8} gap="$4">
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
                        <Text fontSize="$sm" color="$gray600" mb={3} textAlign="center">
                            {t("report.thanksMessage",
                                "Recebemos sua denúncia. Nossa equipe vai analisar o caso e tomar as medidas necessárias. Se precisar de mais suporte, fale conosco.")
                            }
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
