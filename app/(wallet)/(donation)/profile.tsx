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

import { useQuery } from "@tanstack/react-query";
import {
  getInstitutionById,
  Institution,
} from "@/connection/wallet/InstitutionConnection";
import { Title, Paragraph } from "@/components/typography";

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
          <Paragraph>
            Erro ao carregar dados da instituição ou instituição não encontrada.
          </Paragraph>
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
      Alert.alert("Aviso", "Nenhum link informado.");
      return;
    }
    Linking.canOpenURL(safe).then((supported) => {
      if (supported) {
        Linking.openURL(safe);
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
        <Title>Sobre Nós</Title>
        <Paragraph>
          {institutionData.description || "Nenhuma descrição disponível."}
        </Paragraph>
      </ScrollView>
    </View>
  );

  const DonationsSection = () => (
    <VStack mt="$4" gap="$4">
      <VStack gap="$4">
        <Title>Razão Social</Title>
        <Paragraph>
          {institutionData.socialReason || "Razão Social não informada."}
        </Paragraph>
      </VStack>
      <VStack gap="$4">
        <Title>CNPJ</Title>
        <Paragraph>{institutionData.document || "CNPJ não informado."}</Paragraph>
      </VStack>
      <VStack gap="$4">
        <Title>Endereço</Title>
        <Paragraph>
          {institutionData.address || "Endereço não informado."}
        </Paragraph>
      </VStack>
      <VStack gap="$4">
        <Title>Contatos</Title>
        <Paragraph>{institutionData.email || "Email não informado."}</Paragraph>
        <Paragraph>{institutionData.phone || "Telefone não informado"}</Paragraph>
      </VStack>
      <VStack gap="$2">
        <Title>Site</Title>
        <Pressable onPress={() => handleOpenLink(institutionData.link)}>
          <Paragraph color="#0097E6">
            {institutionData.link || "Nenhum link informado."}
          </Paragraph>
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
            p="$4"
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

          {activeTab === "sobre" ? <AboutSection /> : <DonationsSection />}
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
            router.push(`/(wallet)/(donation)/institution?id=${id}`);
          }}
          disabled={false}
        >
          <ButtonText>Fazer uma doação</ButtonText>
        </Button>
      </VStack>
    </BaseContainer>
  );
}

const ProfileHeaderSkeleton = () => (
  <HStack width="100%" alignItems="center" gap="$3">
    <Box height={72} width={72} borderRadius={10} backgroundColor="$gray200" />
    <VStack flex={1} justifyContent="center" mt="$1" gap="$2">
      <Box height={16} width="70%" backgroundColor="$gray200" borderRadius="$sm" />
      <Box height={12} width="90%" backgroundColor="$gray200" borderRadius="$sm" />
      <Box height={12} width="50%" backgroundColor="$gray200" borderRadius="$sm" mb="$2" />
      <Divider />
    </VStack>
  </HStack>
);
