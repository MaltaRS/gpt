import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    AlertTriangle,
    Users,
    MessageCircle,
    CreditCard,
    Star,
    Clock,
} from "lucide-react-native";
import {
    VStack,
    HStack,
    Text,
    Button,
    ButtonText,
    ScrollView,
    Box,
    Spinner,
} from "@/gluestackComponents";

import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { Colors } from "@/constants/Colors";
import { Title, Paragraph } from "@/components/typography";

const DeleteAccountScreen = () => {
    const { t } = useTranslation();
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeletePress = () => {
        setShowConfirmationModal(true);
    };

    const handleConfirmDelete = async () => {
        setIsDeleting(true);
        try {
            // TODO: Implement account deletion mutation with n8n workflow
            // This will trigger the n8n workflow for account deletion
            // await deleteAccountMutation.mutateAsync();

            // For now, just show a placeholder
            console.log(
                "Account deletion initiated - n8n workflow should be triggered here",
            );

            // After successful deletion, the user should be logged out
            // and redirected to login screen
        } catch (error) {
            console.error("Error deleting account:", error);
            // Handle error - show toast or alert
        } finally {
            setIsDeleting(false);
        }
    };

    const handleCloseModal = () => {
        setShowConfirmationModal(false);
    };

    const WarningItem = ({
        icon: Icon,
        title,
        description,
    }: {
        icon: any;
        title: string;
        description: string;
    }) => (
        <HStack
            gap="$3"
            alignItems="flex-start"
            p="$3"
            bg="$red50"
            borderRadius="$lg"
            borderWidth={1}
            borderColor="$red100"
        >
            <Box bg="$red100" borderRadius="$full" p="$2" mt="$1">
                <Icon size={16} color={Colors.red500} />
            </Box>
            <VStack flex={1} gap="$1">
                <Text
                    fontFamily="$Inter_600SemiBold"
                    color="$red700"
                    fontSize="$sm"
                >
                    {title}
                </Text>
                <Text fontSize="$xs" color="$red600" lineHeight="$xs">
                    {description}
                </Text>
            </VStack>
        </HStack>
    );

    return (
        <BaseContainer>
            <VStack flex={1}>
                <HeaderContainer title={t("deleteAccount.title")} />

                <ScrollView flex={1} showsVerticalScrollIndicator={false}>
                    <VStack gap="$6" mt="$4" px="$1">
                        <VStack
                            gap="$3"
                            alignItems="center"
                            bg="$red50"
                            borderRadius="$lg"
                            p="$4"
                            borderWidth={1}
                            borderColor="$red100"
                        >
                            <Box bg="$red100" borderRadius="$full" p="$3">
                                <AlertTriangle
                                    size={24}
                                    color={Colors.red500}
                                />
                            </Box>
                            <VStack gap="$2" alignItems="center">
                                <Title size="md" color="$red700">
                                    {t("deleteAccount.warningTitle")}
                                </Title>
                                <Paragraph
                                    size="sm"
                                    color="$red600"
                                    textAlign="center"
                                >
                                    {t("deleteAccount.warningMessage")}
                                </Paragraph>
                            </VStack>
                        </VStack>

                        <VStack gap="$4">
                            <Title size="md" color="$gray800">
                                {t("deleteAccount.whatWillBeLost")}
                            </Title>

                            <VStack gap="$3">
                                <WarningItem
                                    icon={Users}
                                    title={t("deleteAccount.connectionsTitle")}
                                    description={t(
                                        "deleteAccount.connectionsDesc",
                                    )}
                                />

                                <WarningItem
                                    icon={MessageCircle}
                                    title={t("deleteAccount.messagesTitle")}
                                    description={t(
                                        "deleteAccount.messagesDesc",
                                    )}
                                />

                                <WarningItem
                                    icon={CreditCard}
                                    title={t("deleteAccount.paymentsTitle")}
                                    description={t(
                                        "deleteAccount.paymentsDesc",
                                    )}
                                />

                                <WarningItem
                                    icon={Star}
                                    title={t("deleteAccount.reviewsTitle")}
                                    description={t("deleteAccount.reviewsDesc")}
                                />

                                <WarningItem
                                    icon={Clock}
                                    title={t("deleteAccount.historyTitle")}
                                    description={t("deleteAccount.historyDesc")}
                                />
                            </VStack>
                        </VStack>

                        <VStack gap="$4">
                            <Title size="md" color="$gray800">
                                {t("deleteAccount.importantNotes")}
                            </Title>

                            <VStack gap="$3">
                                <Box
                                    bg="$yellow50"
                                    borderRadius="$lg"
                                    p="$4"
                                    borderWidth={1}
                                    borderColor="$yellow200"
                                >
                                    <VStack gap="$2">
                                        <Text
                                            fontFamily="$Inter_600SemiBold"
                                            color="$yellow700"
                                            fontSize="$sm"
                                        >
                                            {t("deleteAccount.backupTitle")}
                                        </Text>
                                        <Text
                                            fontSize="$xs"
                                            color="$yellow600"
                                            lineHeight="$xs"
                                        >
                                            {t("deleteAccount.backupDesc")}
                                        </Text>
                                    </VStack>
                                </Box>

                                <Box
                                    bg="$blue50"
                                    borderRadius="$lg"
                                    p="$4"
                                    borderWidth={1}
                                    borderColor="$blue200"
                                >
                                    <VStack gap="$2">
                                        <Text
                                            fontFamily="$Inter_600SemiBold"
                                            color="$blue700"
                                            fontSize="$sm"
                                        >
                                            {t("deleteAccount.rejoinTitle")}
                                        </Text>
                                        <Text
                                            fontSize="$xs"
                                            color="$blue600"
                                            lineHeight="$xs"
                                        >
                                            {t("deleteAccount.rejoinDesc")}
                                        </Text>
                                    </VStack>
                                </Box>
                            </VStack>
                        </VStack>

                        <VStack gap="$3">
                            <Title size="sm" color="$gray600">
                                {t("deleteAccount.gdprTitle")}
                            </Title>
                            <Text
                                fontSize="$xs"
                                color="$gray500"
                                lineHeight="$xs"
                            >
                                {t("deleteAccount.gdprDesc")}
                            </Text>
                        </VStack>
                    </VStack>
                </ScrollView>

                <VStack
                    gap="$4"
                    bg="$white"
                    p="$4"
                    borderTopWidth={1}
                    borderTopColor="$gray100"
                >
                    <Text
                        fontSize="$xs"
                        color="$gray500"
                        textAlign="center"
                        lineHeight="$xs"
                    >
                        {t("deleteAccount.finalWarning")}
                    </Text>

                    <Button
                        size="lg"
                        variant="solid"
                        action="negative"
                        bg="$red500"
                        onPress={handleDeletePress}
                        isDisabled={isDeleting}
                        $pressed={{ bg: "$red600" }}
                    >
                        {isDeleting ? (
                            <HStack gap="$2" alignItems="center">
                                <Spinner size="small" color="$white" />
                                <ButtonText color="$white">
                                    {t("deleteAccount.deleting")}
                                </ButtonText>
                            </HStack>
                        ) : (
                            <ButtonText color="$white">
                                {t("deleteAccount.deleteButton")}
                            </ButtonText>
                        )}
                    </Button>
                </VStack>
            </VStack>

            <ConfirmationModal
                isOpen={showConfirmationModal}
                title={t("deleteAccount.confirmTitle")}
                message={t("deleteAccount.confirmMessage")}
                onConfirm={handleConfirmDelete}
                onClose={handleCloseModal}
                confirmText={t("deleteAccount.confirmDelete")}
                cancelText={t("deleteAccount.cancel")}
                confirmTextSize={14}
                invert={true}
            />
        </BaseContainer>
    );
};

export default DeleteAccountScreen;
