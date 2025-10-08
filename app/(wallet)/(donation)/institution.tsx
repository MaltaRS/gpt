import {
    Text,
    VStack,
    HStack,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
    ButtonText,
    Box,
    Divider,
    Pressable,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";
import { MoneyInput } from "@/components/ui/MoneyInput";
import { Colors } from "@/constants/Colors";
import { InsufficientBalanceModal } from "@/components/ui/InsufficientBalanceModal";

import { useForm, FormProvider } from "react-hook-form";
import { useBalance } from "@/providers/BalanceProvider";
import { formatCurrency } from "@/utils/formatters";
import { makeDonation } from "@/connection/wallet/WalletConnection";
import { useTranslation } from "react-i18next";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

import { router, useLocalSearchParams } from "expo-router";
import {
    getInstitutionById,
    Institution,
} from "@/connection/wallet/InstitutionConnection";
import { useQuery } from "@tanstack/react-query";

import { useState } from "react";
import {
    Modal,
    View,
    StyleSheet,
    TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
    Paragraph,
    Title,
    ProfileName,
    Tag,
    TabText,
} from "@/components/typography";
import { Notice } from "@/components/ui/Notice";
import { useToken } from "@gluestack-style/react";

interface DonationFormData {
    amount: string;
}

export default function DonationInstitutionValueScreen() {
    const [text700, background100] = useToken("colors", ["text700", "background100"]);
    const { t } = useTranslation();
    const { id } = useLocalSearchParams<{ id: string }>();
    const [showModal, setShowModal] = useState(false);
    const [showInsufficientBalanceModal, setShowInsufficientBalanceModal] =
        useState(false);
    const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Valores predefinidos (em BRL)
    const predefinedAmounts = [100, 250, 500, 1000];

    // Buscar dados da instituição com retry
    const {
        data: institution,
        isLoading: loading,
        error,
        refetch,
    } = useQuery<Institution>({
        queryKey: ["institution", id],
        queryFn: () => getInstitutionById(id as string),
        enabled: !!id,
        retry: 3,
        retryDelay: 1000,
        staleTime: 5 * 60 * 1000,
    });

    const formatTagForDisplay = (tag: string): string => {
        switch (tag) {
            case "CHILDREN":
                return t("donations.categories.children");
            case "ANIMALS":
                return t("donations.categories.animals");
            case "EDUCATION":
                return t("donations.categories.education");
            case "HEALTH":
                return t("donations.categories.health");
            case "ENVIRONMENT":
                return t("donations.categories.environment");
            case "OTHER":
                return t("donations.categories.other");
            default:
                return tag.charAt(0) + tag.slice(1).toLowerCase();
        }
    };

    const methods = useForm<DonationFormData>({
        defaultValues: { amount: "" },
    });
    const { balance, isLoading: isBalanceLoading } = useBalance();

    const formattedBalance =
        balance !== null ? formatCurrency(balance / 100) : "R$ 0,00";

    const handleMaxPress = () => {
        if (balance !== null) {
            methods.setValue(
                "amount",
                (balance / 100).toFixed(2).replace(".", ","),
            );
            setSelectedAmount(null);
        }
    };

    const handlePredefinedAmountPress = (amount: number) => {
        setSelectedAmount(amount);
        methods.setValue("amount", amount.toFixed(2).replace(".", ","));
    };

    const HeaderInfoProfile = () => {
        if (!institution) return null;

        const formattedTags = (institution.tags ?? []).map(formatTagForDisplay);

        return (
            <VStack>
                <VStack alignItems="center" justifyContent="center" gap="$4">
                    <Avatar size="xl" rounded="$md" bg="$white">
                        {institution.image ? (
                            <AvatarImage
                                source={{ uri: institution.image }}
                                accessibilityLabel={institution.name}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: 12,
                                }}
                            />
                        ) : (
                            <AvatarFallbackText>
                                {institution.name}
                            </AvatarFallbackText>
                        )}
                    </Avatar>

                    <VStack gap="$1" alignItems="center">
                        <HStack
                            gap="$1"
                            alignItems="center"
                            justifyContent="center"
                        >
                            <ProfileName>{institution.name}</ProfileName>
                            <MaterialIcons
                                name="verified"
                                size={12}
                                color="#00B3FF"
                            />
                        </HStack>

                        {!!formattedTags.length && (
                            <Tag size="xs">{formattedTags.join(", ")}</Tag>
                        )}

                        <HStack
                            gap="$2"
                            alignItems="center"
                            justifyContent="center"
                        >
                            <Ionicons
                                name="location-outline"
                                size={12}
                                color={Colors.gray600}
                            />
                            <Paragraph size="xs" color="$gray500">
                                {institution.city}
                                {institution.state
                                    ? ` - ${institution.state}`
                                    : ""}
                            </Paragraph>
                        </HStack>
                    </VStack>

                    <Divider />
                </VStack>
            </VStack>
        );
    };

    const PredefinedAmountPills = () => (
        <VStack gap="$4">
            <Paragraph size="sm">{t("donation.suggestedAmounts")}</Paragraph>

            <HStack gap="$3" flexWrap="wrap" justifyContent="space-between">
                {predefinedAmounts.map((amount) => {
                    const isSelected = selectedAmount === amount;

                    return (
                        <Pressable
                            key={amount}
                            onPress={() => handlePredefinedAmountPress(amount)}
                            bgColor={isSelected ? "$primaryLight" : "$gray100"}
                            px="$4"
                            py="$2"
                            rounded="$full"
                            alignItems="center"
                            justifyContent="center"
                            shadowColor="#000"
                            shadowOffset={{ width: 0, height: 1 }}
                            shadowOpacity={0.05}
                            shadowRadius={1.5}
                            minWidth="$20"
                        >
                            <TabText
                                color={isSelected ? "$primaryDefault" : ""}
                            >
                                R$ {amount.toFixed(2).replace(".", ",")}
                            </TabText>
                        </Pressable>
                    );
                })}
            </HStack>
        </VStack>
    );

    const AmountSection = () => (
        <VStack width="100%" gap="$4">
            <Title size="md">{t("donation.chooseAmount")}</Title>

            <PredefinedAmountPills />

            <HStack alignItems="center" space="sm">
                <Box flex={1} height={1} backgroundColor="$gray200" />
                <Paragraph size="xs" color="$gray500">
                    {t("donation.orEnterAmount")}
                </Paragraph>
                <Box flex={1} height={1} backgroundColor="$gray200" />
            </HStack>

            <HStack alignItems="center">
                <Paragraph size="sm">
                    {t("donation.availableBalance")}&nbsp;
                </Paragraph>
                <Paragraph fontSize="$sm" weight="semibold">
                    {isBalanceLoading ? t("common.loading") : formattedBalance}
                </Paragraph>
            </HStack>

            <MoneyInput name="amount" onMaxPress={handleMaxPress} />

            <Notice
                title={t("donation.notice.title")}
                description={t("donation.notice.description")}
                iconName="heart"
            />
        </VStack>
    );

    const handleDonationClick = async () => {
        const amountValue = methods.watch("amount");

        if (!amountValue) {
            return;
        }

        setIsSubmitting(true);

        try {
            const donationAmount = Math.round(
                parseFloat(amountValue.replace(",", ".")) * 100,
            );

            if (balance !== null && balance < donationAmount) {
                setShowInsufficientBalanceModal(true);
                return;
            }

            setShowModal(true);
        } catch (error) {
            console.error("Erro ao validar doação:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const onSubmit = async (data: DonationFormData) => {
        setIsSubmitting(true);

        try {
            const donationAmount = Math.round(
                parseFloat(data.amount.replace(",", ".")) * 100,
            );

            await makeDonation({
                institutionId: id as string,
                amount: donationAmount,
            });

            console.log(t("donation.confirmation.logMessage"), data);

            setShowModal(false);
            router.back();
        } catch (error) {
            console.error("Erro ao fazer doação:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <BaseContainer>
                <HeaderContainer title={t("donation.title")} />
                <VStack
                    flex={1}
                    justifyContent="center"
                    alignItems="center"
                    gap="$4"
                    mt="$8"
                >
                    <Text fontSize={16} color="$gray700" textAlign="center">
                        {t("donation.loading.institution")}
                    </Text>
                    <Text
                        fontSize={14}
                        color="$gray500"
                        textAlign="center"
                        mt="$2"
                    >
                        {t("donation.loading.wait")}
                    </Text>
                </VStack>
            </BaseContainer>
        );
    }

    if (error || !institution) {
        return (
            <BaseContainer>
                <HeaderContainer title={t("donation.title")} />
                <VStack
                    flex={1}
                    justifyContent="center"
                    alignItems="center"
                    px="$4"
                    space="md"
                >
                    <Text
                        fontSize={18}
                        fontFamily="$heading"
                        color="$red600"
                        textAlign="center"
                    >
                        {t("donation.error.title")}
                    </Text>
                    <Text fontSize={16} color="$gray700" textAlign="center">
                        {error
                            ? t("donation.error.connectionMessage")
                            : t("donation.error.notFoundMessage")}
                    </Text>
                    <VStack space="sm" width="100%" mt="$4">
                        <Button onPress={() => refetch()} variant="outline">
                            <ButtonText>{t("common.tryAgain")}</ButtonText>
                        </Button>
                        <Text
                            fontSize={14}
                            color="$gray500"
                            textAlign="center"
                            mt="$2"
                        >
                            {t("donation.institutionId")}{" "}
                            {id || t("common.notInformed")}
                        </Text>
                    </VStack>
                </VStack>
            </BaseContainer>
        );
    }

    return (
        <BaseContainer>
            <HeaderContainer title={t("donation.title")} />

            <FormProvider {...methods}>
                <VStack flex={1} width="$full" gap="$4" mt="$6">
                    <HeaderInfoProfile />
                    <AmountSection />
                </VStack>

                <Box mb="$6">
                    <Button
                        onPress={handleDonationClick}
                        disabled={
                            !methods.watch("amount") ||
                            Number(
                                methods.watch("amount").replace(",", "."),
                            ) === 0 ||
                            isSubmitting
                        }
                    >
                        <ButtonText>
                            {isSubmitting
                                ? t("common.loading")
                                : t("donation.donateButton")}
                        </ButtonText>
                    </Button>
                </Box>
            </FormProvider>

            <Modal
                visible={showModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowModal(false)}>
                    <View style={styles.overlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalContainer}>
                                <View style={styles.closeIconContainer}>
                                    <TouchableWithoutFeedback
                                        onPress={() => setShowModal(false)}
                                    >
                                        <Ionicons
                                            name="close"
                                            size={18}
                                            color={Colors.gray700}
                                        />
                                    </TouchableWithoutFeedback>
                                </View>

                                <Title mb="$6">
                                    {t("donation.confirmation.title")}
                                </Title>

                                <Paragraph size="md" color="$gray800">
                                    {t("donation.confirmation.aboutToDonate")}{" "}
                                    <Paragraph color="$gray800" size="md">
                                        R$ {methods.watch("amount")}
                                    </Paragraph>{" "}
                                    {t("donation.confirmation.to")}{" "}
                                    <Paragraph color="$gray800" size="sm">
                                        {institution.name}
                                    </Paragraph>
                                    {t("donation.confirmation.confirmMessage")}
                                </Paragraph>

                                <VStack mt="$6" mb="$3">
                                    <Button
                                        onPress={methods.handleSubmit(onSubmit)}
                                        disabled={isSubmitting}
                                    >
                                        <ButtonText>
                                            {isSubmitting
                                                ? t(
                                                      "donation.processing",
                                                      "Processando...",
                                                  )
                                                : t(
                                                      "donation.confirmation.confirmButton",
                                                  )}
                                        </ButtonText>
                                    </Button>
                                </VStack>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <InsufficientBalanceModal
                isOpen={showInsufficientBalanceModal}
                onClose={() => setShowInsufficientBalanceModal(false)}
                requiredAmount={
                    parseFloat(methods.watch("amount").replace(",", ".")) * 100
                }
                availableBalance={balance || 0}
            />
        </BaseContainer>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "flex-end",
    },
    modalContainer: {
        width: "100%",
        backgroundColor: "#fff",
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        padding: 12,
        paddingTop: 24,
        position: "relative",
    },
    closeIconContainer: {
        position: "absolute",
        top: 20,
        backgroundColor: Colors.gray100,
        borderRadius: 18,
        right: 20,
        padding: 8,
        zIndex: 1,
    },
});
