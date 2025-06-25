import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { View, TouchableOpacity, ScrollView } from "react-native";
import { useRouter } from "expo-router";

import {
  Text,
  VStack,
  HStack,
  Image,
  InputSlot,
  Input,
  InputField,
  InputIcon,
  FlatList,
  Divider,
  Box,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import { CategoryTabs } from "@/components/tabs/explore/CategoryTabs";

import { Search, X } from "lucide-react-native";

import {
  getInstitutions,
  Institution,
  getTabs,
  Tabs,
} from "@/connection/wallet/InstitutionConnection";



export default function ListInstitution() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Geral");

  const {
    data: institutions = [],
    isLoading: loading,
    error,
  } = useQuery<Institution[]>({
    queryKey: ["institutions"],
    queryFn: getInstitutions,
  });

  const {
    data: tabs = [],
    isLoading: tabsLoading,
    error: tabsError,
  } = useQuery<Tabs[]>({
    queryKey: ["institution-tabs"],
    queryFn: getTabs,
  });

  // formata as tags para exibição em português
  const formatTagForDisplay = (tag: string): string => {
    switch (tag) {
      case "CHILDREN":
        return "Crianças";
      case "ANIMALS":
        return "Animais";
      case "EDUCATION":
        return "Educação";
      case "HEALTH":
        return "Saúde";
      case "ENVIRONMENT":
        return "Meio Ambiente";
      case "OTHER":
        return "Outros";
      default:
        return tag.charAt(0) + tag.slice(1).toLowerCase();
    }
  };

  const filteredInstitutions = institutions.filter((inst) => {
    const searchLower = search.trim().toLowerCase();
    const nameLower = inst.name.toLowerCase();
    const descLower = inst.description?.toLowerCase() ?? "";
    const instTags = Array.isArray(inst.tags) ? inst.tags : [];

    const matchesSearch =
      searchLower === "" ||
      nameLower.includes(searchLower) ||
      descLower.includes(searchLower);

    const matchesCategory =
      selectedCategory === "Geral" ||
      instTags.includes(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  const ItemListProfile = ({ institution }: { institution: Institution }) => (
    <TouchableOpacity
      onPress={() =>
        router.push({
          pathname: "/(wallet)/(donation)/profile",
          params: { id: institution.id },
        })
      }
      style={{ width: "100%" }}
    >
      <VStack mt="$2">
        <HStack width="100%" alignItems="center" gap="$3">
          <Image
            source={{ uri: institution.image }}
            alt={institution.name}
            style={{ height: 72, width: 72, borderRadius: 10 }}
          />

          <VStack flex={1} justifyContent="center" mt="1">
            <HStack alignItems="center">
              <Text
                size="md"
                fontFamily="$Inter_600SemiBold"
                color="$gray800"
              >
                {institution.name}
              </Text>
            </HStack>

            <Text
              size="xs"
              color="$gray600"
              lineHeight="$sm"
              fontFamily="$Inter_500Medium"
            >
              {institution.tags.length > 0
                ? institution.tags
                    .map((tag) => formatTagForDisplay(tag))
                    .join(", ")
                : ""}
            </Text>
            <Text
              size="xs"
              color="$gray500"
              fontFamily="$Inter_400Regular"
              mb="$2"
            >
              {institution.city}
              {institution.state ? ` - ${institution.state}` : ""}
            </Text>
            <Divider />
          </VStack>
        </HStack>
      </VStack>
    </TouchableOpacity>
  );

  const InlineSkeletonCard = () => (
    <VStack mt="$2">
      <HStack width="100%" alignItems="center" gap="$3">
        <Box height={72} width={72} borderRadius={10} backgroundColor="$gray200" />
        <VStack flex={1} justifyContent="center" mt="1" gap="$2">
          <Box height={16} width="70%" backgroundColor="$gray200" borderRadius="$sm" />
          <Box height={12} width="90%" backgroundColor="$gray200" borderRadius="$sm" />
          <Box height={12} width="50%" backgroundColor="$gray200" borderRadius="$sm" mb="$2" />
          <Divider />
        </VStack>
      </HStack>
    </VStack>
  );

  return (
    <BaseContainer>
      <HeaderContainer title="Doação" />

      <VStack gap="$4" width="100%" pt="$6" flex={1}>
        <Input
          w="$full"
          variant="rounded"
          bgColor="$gray100"
          size="xl"
          borderWidth={0}
          alignItems="center"
        >
          <InputSlot bgColor="$gray100" pl="$5" pt="$1">
            <InputIcon>
              <Search size={20} color="#6B7280" />
            </InputIcon>
          </InputSlot>
          <InputField
            pl="$3"
            bgColor="$gray100"
            placeholder="Pesquisar"
            placeholderTextColor="#6B7280"
            size="lg"
            value={search}
            onChangeText={setSearch}
          />
          {search.trim() !== "" && (
            <InputSlot
              bgColor="$gray100"
              pr="$3"
              pt="$1"
              onPress={() => setSearch("")}
            >
              <InputIcon>
                <X size={20} color="#62656b" />
              </InputIcon>
            </InputSlot>
          )}
        </Input>

        {tabsLoading ? (
          <Text color="$gray500">Carregando categorias...</Text>
        ) : tabsError ? (
          <Text color="red">Erro ao carregar categorias</Text>
        ) : (
          <CategoryTabs
            categories={tabs}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            type="lightBlue"
          />
        )}

        {loading ? (
          <FlatList
            data={Array(6).fill(null)}
            keyExtractor={(_, idx) => `skeleton-${idx}`}
            renderItem={() => <InlineSkeletonCard />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              gap: 16,
              marginTop: 8,
              marginLeft: 4,
              paddingBottom: 20,
            }}
          />
        ) : error ? (
          <Text color="red">Erro ao carregar instituições</Text>
        ) : (
          <FlatList
            data={filteredInstitutions}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => <ItemListProfile institution={item} />}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              gap: 16,
              marginTop: 8,
              paddingBottom: 20,
            }}
          />
        )}
      </VStack>
    </BaseContainer>
  );
}