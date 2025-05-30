import { useState } from "react";

import { ActivityIndicator } from "react-native";

import { useRouter } from "expo-router";

import {
    VStack,
    Input,
    InputSlot,
    InputField,
    InputIcon,
    Divider,
    Text,
    HStack,
    Pressable,
    ButtonText,
    Box,
    ScrollView,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogContent,
} from "@/gluestackComponents";

import { Check, Search, X, AlertCircle } from "lucide-react-native";

import { useAuth } from "@/Context/AuthProvider";

import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";

import { updateProfile } from "@/connection/auth/UserConnection";
import {
    fetchCategories,
    Subcategory,
} from "@/connection/category/CategoryConnection";

import InterestsSkeleton from "@/components/config/InterestsSkeleton";
import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import { Button } from "@/components/ui/Button";

import { toast } from "burnt";

const MAX_SUBCATEGORIES = 4;

export default function CategoryScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    // Busca categorias e subcategorias do backend
    const { data: categories, isLoading: isLoadingCategories } = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories,
    });

    // Estado para categoria selecionada
    const [category, setCategory] = useState<string>("Todos");
    // Estado para busca
    const [search, setSearch] = useState("");
    // Estado para subcategorias selecionadas (ids)
    const [selectedSubcategories, setSelectedSubcategories] = useState<
        number[]
    >(user?.interests ? user.interests.map(Number).filter(Boolean) : []);
    const [showLimitAlert, setShowLimitAlert] = useState(false);

    // Gravação correta, igual seu padrão
    const { mutate: updateUserProfile, isPending } = useMutation({
        mutationFn: updateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
            toast({
                title: "Categorias atualizadas com sucesso",
                duration: 2000,
            });
            router.back();
        },
    });

    // Filtrar subcategorias conforme busca e categoria
    const getFilteredSubcategories = () => {
        if (!categories) return [];
        let filtered = categories;
        if (category !== "Todos") {
            filtered = categories.filter((cat) => cat.name === category);
        }
        let allSubs = filtered.flatMap((cat) =>
            cat.subcategories.map((sub) => ({
                ...sub,
                category: cat.name,
            })),
        );
        if (search.trim()) {
            allSubs = allSubs.filter(({ name }) =>
                name.toLowerCase().includes(search.trim().toLowerCase()),
            );
        }
        return allSubs;
    };

    // Limite de seleção de subcategorias
    const handleToggleSubcategory = (subId: number) => {
        if (selectedSubcategories.includes(subId)) {
            setSelectedSubcategories((prev) => prev.filter((s) => s !== subId));
        } else {
            if (selectedSubcategories.length >= MAX_SUBCATEGORIES) {
                setShowLimitAlert(true);
                return;
            }
            setSelectedSubcategories((prev) => [...prev, subId]);
        }
    };

    // Tabs de categoria
    const CategoryTabs = () => (
        <HStack flexWrap="wrap" gap="$2" mb="$2">
            <Pressable
                key="Todos"
                onPress={() => setCategory("Todos")}
                bg={category === "Todos" ? "#00A8FF" : "#E5E7EB"}
                px="$3"
                py="$1"
                borderRadius="$full"
            >
                <Text color={category === "Todos" ? "#fff" : "#111"}>
                    Todos
                </Text>
            </Pressable>
            {categories?.map((cat) => (
                <Pressable
                    key={cat.id}
                    onPress={() => setCategory(cat.name)}
                    bg={category === cat.name ? "#00A8FF" : "#E5E7EB"}
                    px="$3"
                    py="$1"
                    borderRadius="$full"
                >
                    <Text color={category === cat.name ? "#fff" : "#111"}>
                        {cat.name}
                    </Text>
                </Pressable>
            ))}
        </HStack>
    );

    // Lista de subcategorias agrupadas por categoria
    const SubcategoryList = () => {
        const filteredSubs = getFilteredSubcategories();
        // Agrupar por categoria
        const grouped: Record<string, Subcategory[]> = {};
        filteredSubs.forEach((sub) => {
            if (!grouped[sub.category]) grouped[sub.category] = [];
            grouped[sub.category].push(sub);
        });
        return (
            <VStack space="md">
                {Object.entries(grouped).map(([cat, subs]) => (
                    <VStack key={cat} space="sm" mb="$4">
                        <Text
                            fontSize={17}
                            fontWeight="$bold"
                            color="$gray800"
                            mb="$1"
                        >
                            {cat}
                        </Text>
                        <Divider />
                        {subs.map((sub) => {
                            const isSelected = selectedSubcategories.includes(
                                sub.id,
                            );
                            const disabled =
                                !isSelected &&
                                selectedSubcategories.length >=
                                    MAX_SUBCATEGORIES;
                            return (
                                <Pressable
                                    key={sub.id}
                                    onPress={() =>
                                        handleToggleSubcategory(sub.id)
                                    }
                                    py="$2"
                                    opacity={disabled ? 0.5 : 1}
                                >
                                    <HStack
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Text
                                            fontSize={15}
                                            color={
                                                disabled
                                                    ? "$gray500"
                                                    : "$gray800"
                                            }
                                        >
                                            {sub.name}
                                        </Text>
                                        <Box
                                            width="$5"
                                            height="$5"
                                            borderRadius="$full"
                                            borderWidth={2}
                                            borderColor={
                                                isSelected
                                                    ? "$primaryDefault"
                                                    : "$gray400"
                                            }
                                            bg={
                                                isSelected
                                                    ? "$primaryDefault"
                                                    : "transparent"
                                            }
                                            alignItems="center"
                                            justifyContent="center"
                                        >
                                            {isSelected && (
                                                <Check
                                                    size={12}
                                                    color="white"
                                                />
                                            )}
                                        </Box>
                                    </HStack>
                                </Pressable>
                            );
                        })}
                    </VStack>
                ))}
            </VStack>
        );
    };

    if (isLoadingCategories) {
        return <InterestsSkeleton />;
    }

    return (
        <BaseContainer>
            <HeaderContainer title="Categorias e Subcategorias" />
            <VStack flex={1} px="$1" gap="$2" pt="$2">
                <Input
                    w="$full"
                    variant="rounded"
                    bgColor="$gray100"
                    size="xl"
                    borderWidth={0}
                    alignItems="center"
                >
                    <InputSlot pl="$5" pt="$1">
                        <InputIcon>
                            <Search size={20} color="#6B7280" />
                        </InputIcon>
                    </InputSlot>
                    <InputField
                        pl="$3"
                        bgColor="$gray100"
                        placeholder="Pesquisar subcategoria..."
                        placeholderTextColor="#6B7280"
                        size="lg"
                        value={search}
                        onChangeText={setSearch}
                    />
                    {search.trim() !== "" && (
                        <InputSlot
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
                <CategoryTabs />
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    flex={1}
                >
                    <SubcategoryList />
                </ScrollView>

                {selectedSubcategories.length > 0 && (
                    <VStack
                        bg="$gray100"
                        p="$4"
                        borderRadius="$lg"
                        mt="$2"
                        mb="$2"
                    >
                        <Text fontSize={16} fontWeight="$semibold" mb="$2">
                            Subcategorias selecionadas (
                            {selectedSubcategories.length}/{MAX_SUBCATEGORIES}):
                        </Text>
                        <VStack space="sm">
                            {selectedSubcategories.map(
                                (subId: number, index: number) => (
                                    <HStack
                                        key={subId}
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Text
                                            fontSize={15}
                                            fontWeight="$medium"
                                        >
                                            {index + 1}- {subId}
                                        </Text>
                                        <Pressable
                                            onPress={() =>
                                                handleToggleSubcategory(subId)
                                            }
                                        >
                                            <Text
                                                fontSize={14}
                                                color="$primaryDefault"
                                            >
                                                Remover
                                            </Text>
                                        </Pressable>
                                    </HStack>
                                ),
                            )}
                        </VStack>
                    </VStack>
                )}

                <Button
                    size="xl"
                    mt="$2"
                    mb="$2"
                    variant="solid"
                    action="primary"
                    onPress={() =>
                        updateUserProfile({
                            interests: selectedSubcategories.map(String),
                        })
                    }
                >
                    {isPending ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <ButtonText textAlign="center">Salvar</ButtonText>
                    )}
                </Button>
            </VStack>

            {/* Alerta de limite atingido */}
            {showLimitAlert && (
                <AlertDialog
                    isOpen={showLimitAlert}
                    onClose={() => setShowLimitAlert(false)}
                >
                    <AlertDialogBackdrop />
                    <AlertDialogContent
                        bg="$white"
                        borderRadius="$xl"
                        maxWidth="90%"
                        width={300}
                    >
                        <VStack space="md" p="$4">
                            <HStack space="sm" alignItems="center">
                                <Box
                                    bg="$primaryLighter"
                                    p="$2"
                                    borderRadius="$full"
                                >
                                    <AlertCircle
                                        size={24}
                                        color="$primaryDefault"
                                    />
                                </Box>
                                <Text
                                    fontSize={18}
                                    fontWeight="$bold"
                                    color="$gray900"
                                >
                                    Limite atingido
                                </Text>
                            </HStack>
                            <Text fontSize={16} color="$gray700">
                                Você já selecionou {MAX_SUBCATEGORIES}{" "}
                                subcategorias. Remova alguma antes de adicionar
                                uma nova.
                            </Text>
                            <Button
                                variant="solid"
                                bg="$primaryDefault"
                                borderRadius="$lg"
                                py="$2.5"
                                onPress={() => setShowLimitAlert(false)}
                                alignSelf="flex-end"
                                mt="$2"
                            >
                                <ButtonText color="$white">Entendi</ButtonText>
                            </Button>
                        </VStack>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </BaseContainer>
    );
}
