import { useState } from "react";
import {
    Text,
    VStack,
    HStack,
    ButtonText,
    ScrollView,
    Box,
    Divider,
    Pressable,
    View,
} from "@/gluestackComponents";
import { Linking, Alert } from "react-native";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Button } from "@/components/ui/Button";
import { TabButton } from "@/components/ui/TabButton";
import { ProfileHeader } from "@/components/tabs/donation/ProfileDonation";

import { useRouter, useLocalSearchParams } from "expo-router";
import TitleInfo from "@/components/ui/TitleInfo";

import { useQuery } from "@tanstack/react-query";
import {
    getInstitutionById,
    Institution,
} from "@/connection/wallet/InstitutionConnection";

export default function ProfileInstitution() {
    const router = useRouter();
    const { id } = useLocalSearchParams();
    const [activeTab, setActiveTab] = useState<"sobre" | "doadores">("sobre");

    const {
        data: institutionData,
        isLoading,
        error,
    } = useQuery<Institution>({
        queryKey: ["institution", id],
        queryFn: () => getInstitutionById(id as string),
        enabled: !!id,
    });

    if (isLoading) {
        return (
            <BaseContainer>
                <HeaderContainer title="Instituição" />
                <VStack flex={1} gap="$4" pt="$6">
                    <ProfileHeaderSkeleton />
                </VStack>
            </BaseContainer>
        );
    }

    if (error || !institutionData) {
        return (
            <BaseContainer>
                <HeaderContainer title="Instituição" />
                <VStack flex={1} justifyContent="center" alignItems="center">
                    <Text>
                        Erro ao carregar dados da instituição ou instituição não
                        encontrada.
                    </Text>
                </VStack>
            </BaseContainer>
        );
    }

    const handleOpenLink = (url: string) => {
        if (!url) {
            Alert.alert("Aviso", "Nenhum link informado.");
            return;
        }
        Linking.canOpenURL(url).then((supported) => {
            if (supported) {
                Linking.openURL(url);
            } else {
                Alert.alert("Erro", "Não foi possível abrir o link.");
            }
        });
    };
    const AboutSection = () => (
        <View style={{ flex: 1 }}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingVertical: 16 }}
            >
                <TitleInfo title="Sobre nós" />
                <Text
                    fontSize="$md"
                    color="$gray800"
                    lineHeight={24}
                    style={{ marginTop: 12 }}
                >
                    {institutionData.description ||
                        "Nenhuma descrição disponível."}
                </Text>
            </ScrollView>
        </View>
    );

    const DonationsSection = () => (
        <VStack mt="$4" gap="$4">
            <VStack gap="4">
                <TitleInfo title="Razão Social" />
                <Text
                    fontFamily="$Inter_400Regular"
                    fontSize="$md"
                    color="$gray700"
                    lineHeight={20}
                >
                    {institutionData.socialReason ||
                        "Razão Social não informada."}
                </Text>
            </VStack>
            <VStack gap="4">
                <TitleInfo title="CNPJ" />
                <Text
                    fontFamily="$Inter_400Regular"
                    fontSize="$md"
                    color="$gray700"
                    lineHeight={20}
                >
                    {institutionData.document || "CNPJ não informado."}
                </Text>
            </VStack>
            <VStack gap="4">
                <TitleInfo title="Endereço" />
                <Text
                    fontFamily="$Inter_400Regular"
                    fontSize="$md"
                    color="$gray700"
                    lineHeight={20}
                >
                    {institutionData.address || "Endereço não informado."}
                </Text>
            </VStack>
            <VStack gap="4">
                <TitleInfo title="Contatos" />
                <Text
                    fontFamily="$Inter_400Regular"
                    fontSize="$md"
                    color="$gray700"
                    lineHeight={20}
                >
                    {institutionData.email || "Email não informado."}
                </Text>
                <Text
                    fontFamily="$Inter_400Regular"
                    fontSize="$md"
                    color="$gray700"
                    lineHeight={20}
                >
                    {institutionData.phone || "Telefone não informado"}
                </Text>
            </VStack>
            <VStack gap="2">
                <TitleInfo title="Site" />

                <Pressable onPress={() => handleOpenLink(institutionData.link)}>
                    <Text
                        fontFamily="$Inter_400Regular"
                        fontSize="$md"
                        color="#0097E6"
                        lineHeight={20}
                    >
                        {institutionData.link || "Nenhum link informado."}
                    </Text>
                </Pressable>
            </VStack>
        </VStack>
    );

    return (
        <BaseContainer>
            <VStack gap="$4">
                <HeaderContainer title="Instituição" />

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
                        mt="$6"
                        mb="$2"
                        backgroundColor="$gray100"
                        p={4}
                        borderRadius="$full"
                        alignItems="center"
                        justifyContent="center"
                        alignSelf="center"
                        width="$full"
                    >
                        <TabButton
                            title="Sobre"
                            isActive={activeTab === "sobre"}
                            onPress={() => setActiveTab("sobre")}
                        />
                        <TabButton
                            title="Informações"
                            isActive={activeTab === "doadores"}
                            onPress={() => setActiveTab("doadores")}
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
                            `/(wallet)/(donation)/institution?id=${id}`,
                        );
                    }}
                    disabled={false}
                >
                    <ButtonText
                        textAlign="center"
                        fontFamily="$Inter_600SemiBold"
                        size="xl"
                        lineHeight={24}
                        letterSpacing={0.2}
                    >
                        Fazer uma doação
                    </ButtonText>
                </Button>
            </VStack>
        </BaseContainer>
    );
}

const ProfileHeaderSkeleton = () => (
    <HStack width="100%" alignItems="center" gap="$3">
        <Box
            height={72}
            width={72}
            borderRadius={10}
            backgroundColor="$gray200"
        />
        <VStack flex={1} justifyContent="center" mt="1" gap="$2">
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
