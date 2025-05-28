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
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import { CategoryTabs } from "@/components/tabs/explore/CategoryTabs";

import { Search, SlidersHorizontal, X } from "lucide-react-native";

import {
    getInstitutions,
    Institution,
} from "@/connection/wallet/InstitutionConnection";

import { ExploreCardSkeleton } from "@/components/tabs/explore/ExploreCardSkeleton";

export default function ListInstituition() {
    const router = useRouter();

    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("Geral");

    const {
        data: institutions = [],
        isLoading: loading,
        error,
    } = useQuery({
        queryKey: ["institutions"],
        queryFn: getInstitutions,
    });

    const rawCategories = [
        "CHILDREN",
        "ANIMALS",
        "EDUCATION",
        "HEALTH",
        "ENVIRONMENT",
        "OTHER",
    ];
    const categories = [
        { name: "Geral", filterName: "Geral" },
        ...rawCategories.map((cat) => ({
            name: cat.charAt(0) + cat.slice(1).toLowerCase(),
            filterName: cat,
        })),
    ];

    const filteredInstitutions = institutions.filter((inst) => {
        const matchesSearch =
            search.trim() === "" ||
            inst.name.toLowerCase().includes(search.toLowerCase()) ||
            inst.description.toLowerCase().includes(search.toLowerCase());
        const matchesCategory =
            selectedCategory === "Geral" ||
            inst.tags.includes(selectedCategory.toUpperCase());
        return matchesSearch && matchesCategory;
    });

    const ItemListProfile = ({ institution }: { institution: Institution }) => {
        return (
            <View>
                <HStack width="100%" alignItems="center" gap="$2">
                    <Image
                        source={{ uri: institution.image }}
                        alt="image"
                        style={{ height: 80, width: 80, borderRadius: 8 }}
                    />

                    <TouchableOpacity
                        onPress={() =>
                            router.push({
                                pathname: "/(wallet)/(donation)/instituition",
                                params: { id: institution.id },
                            })
                        }
                        style={{ flex: 1 }}
                    >
                        <VStack
                            gap="$1"
                            flex={1}
                            justifyContent="center"
                            height={80}
                        >
                            <HStack alignItems="center">
                                <Text bold fontSize={19}>
                                    {institution.name}
                                </Text>
                                {/* Adapte para mostrar verificado se necessário */}
                            </HStack>
                            <Text fontSize={15} color="$gray900">
                                {institution.tags.join(", ")} -{" "}
                                {institution.city}
                                {institution.state
                                    ? ` - ${institution.state}`
                                    : ""}
                            </Text>
                            <Divider mt="$2" bgColor="$gray300" />
                        </VStack>
                    </TouchableOpacity>
                </HStack>
            </View>
        );
    };

    return (
        <BaseContainer>
            <HeaderContainer title="Doação" />

            <VStack space="md" width="100%" pt="$4" flex={1}>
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
                            bgColor="#E5E7EB"
                            pr="$3"
                            pt="$1"
                            onPress={() => {
                                setSearch("");
                            }}
                        >
                            <InputIcon>
                                <X size={20} color="#62656b" />
                            </InputIcon>
                        </InputSlot>
                    )}
                </Input>

                <VStack>
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    >
                        <HStack space="sm">
                            <CategoryTabs
                                categories={categories}
                                selectedCategory={selectedCategory}
                                onSelectCategory={(category) =>
                                    setSelectedCategory(category)
                                }
                                type="lightBlue"
                            />
                        </HStack>
                    </ScrollView>
                </VStack>

                {loading ? (
                    <FlatList
                        data={Array(6).fill(null)}
                        keyExtractor={(_, idx) => `skeleton-${idx}`}
                        renderItem={() => <ExploreCardSkeleton />}
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{
                            gap: 16,
                            marginTop: 8,
                            paddingBottom: 20,
                        }}
                    />
                ) : error ? (
                    <Text color="red">Erro ao carregar instituições</Text>
                ) : (
                    <FlatList
                        data={filteredInstitutions}
                        keyExtractor={(item: any) => item.id}
                        renderItem={({ item }: { item: any }) => (
                            <ItemListProfile institution={item} />
                        )}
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
