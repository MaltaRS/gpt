import React, { useState } from "react";
import { Linking, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import {
    VStack,
    HStack,
    ButtonText,
    ScrollView,
    Box,
    Divider,
    Pressable,
    View,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";
import { TabButton } from "@/components/ui/TabButton";
import { ProfileHeader } from "@/components/tabs/donation/ProfileDonation";
import { Paragraph, Title } from "@/components/typography";

import {
    getInstitutionById,
    Institution,
} from "@/connection/wallet/InstitutionConnection";

const ProfileHeaderSkeleton = () => (
    <HStack width="100%" alignItems="center" gap="$3">
        <Box
            height={72}
            width={72}
            borderRadius={10}
            backgroundColor="$gray200"
        />
        <VStack flex={1} justifyContent="center" mt="$1" gap="$2">
            <Box
                height={16}
                width="70%"
                backgroundColor="$gray200"
                borderRadius="$sm"
            />
            <Box
                height={12}
                width="90%"
                backgroundColor="$gray200"
                borderRadius="$sm"
            />
            <Box
                height={12}
                width="50%"
                backgroundColor="$gray200"
                borderRadius="$sm"
                mb="$2"
            />
            <Divider />
        </VStack>
    </HStack>
);

export default function ProfileInstitution() {
    const router = useRouter();
    const { t } = useTranslation();
    const { id } = useLocalSearchParams();

    const institutionId = Array.isArray(id)
        ? id[0]
        : typeof id === "string"
          ? id
          : undefined;

    const [activeTab, setActiveTab] = useState<"sobre" | "informacoes">(
        "sobre",
    );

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

    const {
        data: institutionData,
        isLoading,
        error,
    } = useQuery<Institution>({
        queryKey: ["institution", institutionId],
        queryFn: () => getInstitutionById(institutionId as string),
        enabled: !!institutionId,
    });

    if (isLoading) {
        return (
            <BaseContainer>
                <HeaderContainer title={t("institution.title")} />
                <VStack flex={1} gap="$4" pt="$6">
                    <ProfileHeaderSkeleton />
                </VStack>
            </BaseContainer>
        );
    }

    if (error || !institutionData) {
        return (
            <BaseContainer>
                <HeaderContainer title={t("institution.title")} />
                <VStack flex={1} justifyContent="center" alignItems="center">
                    <Paragraph>{t("institution.loading.error")}</Paragraph>
                </VStack>
            </BaseContainer>
        );
    }

    const normalizeUrl = (raw?: string) => {
        if (!raw) return undefined;
        const url = raw.trim();
        if (!/^https?:\/\//i.test(url)) return `https://${url}`;
        return url;
    };

    const handleOpenLink = (url?: string) => {
        const safe = normalizeUrl(url);
        if (!safe) {
            Alert.alert(
                t("institution.alert.warning"),
                t("institution.alert.noLinkProvided"),
            );
            return;
        }
        Linking.canOpenURL(safe).then((supported) => {
            if (supported) {
                Linking.openURL(safe);
            } else {
                Alert.alert(
                    t("institution.alert.error"),
                    t("institution.alert.cannotOpenLink"),
                );
            }
        });

        const AboutSection = () => (
            <View style={{ flex: 1 }}>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingVertical: 16 }}
                >
                    <VStack gap="$2">
                        <Title>{t("institution.sections.aboutUs")}</Title>
                        <Paragraph textAlign="justify" size="sm" flex={1}>
                            {institutionData.description ||
                                t("institution.sections.noDescription")}
                        </Paragraph>
                    </VStack>
                </ScrollView>
            </View>
        );

        const DonationsSection = () => (
            <VStack mt="$4" gap="$4">
                <VStack gap="$2">
                    <Title>{t("institution.sections.socialReason")}</Title>
                    <Paragraph size="sm">
                        {institutionData.socialReason ||
                            t("institution.sections.socialReasonNotProvided")}
                    </Paragraph>
                </VStack>

                <VStack gap="$2">
                    <Title>{t("institution.sections.cnpj")}</Title>
                    <Paragraph size="sm">
                        {institutionData.document ||
                            t("institution.sections.cnpjNotProvided")}
                    </Paragraph>
                </VStack>

                <VStack gap="$2">
                    <Title>{t("institution.sections.address")}</Title>
                    <Paragraph size="sm">
                        {institutionData.address ||
                            t("institution.sections.addressNotProvided")}
                    </Paragraph>
                </VStack>

                <VStack gap="$2">
                    <Title>{t("institution.sections.contacts")}</Title>
                    <Paragraph size="sm">
                        {institutionData.email ||
                            t("institution.sections.emailNotProvided")}
                    </Paragraph>
                    <Paragraph size="sm">
                        {institutionData.phone ||
                            t("institution.sections.phoneNotProvided")}
                    </Paragraph>
                </VStack>

                <VStack gap="$2">
                    <Title>{t("institution.sections.website")}</Title>
                    <Pressable
                        onPress={() => handleOpenLink(institutionData.link)}
                    >
                        <Paragraph color="#0097E6" size="sm">
                            {institutionData.link ||
                                t("institution.sections.noLinkProvided")}
                        </Paragraph>
                    </Pressable>
                </VStack>
            </VStack>
        );

        return (
            <BaseContainer>
                <VStack gap="$4">
                    <HeaderContainer title={t("institution.title")} />

                    <ScrollView
                        mt="$2"
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 10 }}
                    >
                        <ProfileHeader
                            name={institutionData.name}
                            image={institutionData.image}
                            bio={institutionData.bio}
                            categories={institutionData.tags}
                            city={institutionData.city}
                            state={institutionData.state}
                        />

                        <HStack
                            backgroundColor="$gray100"
                            p="$1"
                            borderRadius="$full"
                            alignItems="center"
                            justifyContent="center"
                            alignSelf="center"
                            width="$full"
                            marginTop="$4"
                        >
                            <TabButton
                                title={t("institution.tabs.about")}
                                isActive={activeTab === "sobre"}
                                onPress={() => setActiveTab("sobre")}
                            />
                            <TabButton
                                title={t("institution.tabs.information")}
                                isActive={activeTab === "informacoes"} // 🔧 FIX
                                onPress={() => setActiveTab("informacoes")} // 🔧 FIX
                            />
                        </HStack>

                        {activeTab === "sobre" ? (
                            <AboutSection />
                        ) : (
                            <DonationsSection />
                        )}
                    </ScrollView>
                </VStack>

                <VStack
                    position="absolute"
                    bottom={0}
                    left={0}
                    right={0}
                    backgroundColor="$white"
                    p="$3"
                    pb="$6"
                >
                    <Button
                        onPress={() => {
                            router.push(
                                `/(wallet)/(donation)/institution?id=${institutionId}`,
                            );
                        }}
                        disabled={false}
                    >
                        <ButtonText>{t("institution.donateButton")}</ButtonText>
                    </Button>
                </VStack>
            </BaseContainer>
        );
    };
}
