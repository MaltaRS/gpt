import { useState } from "react";
import { Linking, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";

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
import { Caption, Heading, Label, ProfileName, Paragraph, Title} from "@/components/typography";

import {
  getInstitutionById,
  Institution,
} from "@/connection/wallet/InstitutionConnection";

export default function ProfileInstitution() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  // garante que o id seja string, mesmo que venha como string[] ou undefined
  const institutionId =
    Array.isArray(id) ? id[0] : typeof id === "string" ? id : undefined;

  // 🔧 FIX: usar "informacoes" ao invés de "doadores"
  const [activeTab, setActiveTab] = useState<"sobre" | "informacoes">("sobre");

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
        <VStack gap="$2">
          <Title>Sobre Nós</Title>
          <Paragraph textAlign= "justify"  size="sm">
            {institutionData.description || "Nenhuma descrição disponível."}
          </Paragraph>
        </VStack>
      </ScrollView>
    </View>
  );
  
  const DonationsSection = () => (
    <VStack mt="$4" gap="$4">
      <VStack gap="$2">
        <Title>Razão Social</Title>
        <Paragraph size="sm">
          {institutionData.socialReason || "Razão Social não informada."}
        </Paragraph>
      </VStack>

      <VStack gap="$2">
        <Title>CNPJ</Title>
        <Paragraph size="sm">{institutionData.document || "CNPJ não informado."}</Paragraph>
      </VStack>

      <VStack gap="$2">
        <Title>Endereço</Title>
        <Paragraph size="sm">
          {institutionData.address || "Endereço não informado."}
        </Paragraph>
      </VStack>

      <VStack gap="$2">
        <Title>Contatos</Title>
        <Paragraph size="sm">{institutionData.email || "Email não informado."}</Paragraph>
        <Paragraph size="sm">{institutionData.phone || "Telefone não informado"}</Paragraph>
      </VStack>

      <VStack gap="$2">
        <Title>Site</Title>
        <Pressable onPress={() => handleOpenLink(institutionData.link)}>
          <Paragraph color="#0097E6" size="sm">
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
            backgroundColor="$gray100"
            p="$1"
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
              isActive={activeTab === "informacoes"}        // 🔧 FIX
              onPress={() => setActiveTab("informacoes")}   // 🔧 FIX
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
            router.push(`/(wallet)/(donation)/institution?id=${institutionId}`);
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
