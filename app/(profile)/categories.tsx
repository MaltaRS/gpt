import { useState, useEffect } from "react";

import { ActivityIndicator } from "react-native";

import TitleInfo from "@/components/ui/TitleInfo";

import { Colors } from "@/constants/Colors";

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

import CategoriesSkeleton from "@/components/config/CategoriesSkeleton";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";

import { toast } from "burnt";
import { applyGenderSuffix } from "@/utils/genderUtils";
import { SubcategoryMetadata } from "@/connection/category/CategoryConnection";

const MAX_SUBCATEGORIES = 4;

export default function CategoryScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    // Verificar se o usuário tem gênero definido
    useEffect(() => {
        if (user && !user.gender) {
            router.replace("/(config)/(account)/gender");
        }
    }, [user, router]);

    const { data: categories, isLoading: isLoadingCategories } = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories,
    });

    const [category, setCategory] = useState<string>("Todos");
    const [selectedSubcategories, setSelectedSubcategories] = useState<
        { id: number; name: string }[]
    >(
        user?.subcategories
            ? user.subcategories.map((subcategory) => ({
                  id: subcategory.id,
                  name: subcategory.name,
              }))
            : [],
    );

    const [showLimitAlert, setShowLimitAlert] = useState(false);

    const [search, setSearch] = useState("");

    const { mutate: updateUserProfile, isPending } = useMutation({
        mutationFn: updateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
            toast({
                title: "Categorias atualizadas com sucesso",
                duration: 2000,
            });

            // TODO: Redirecionar para a proxima tela caso tenha vindo do convite;
            router.replace("/(profile)/myprofile");
        },
        onError: (e) => {
            console.log(e);
            toast({
                title: "Erro ao atualizar categorias",
                duration: 2000,
            });
        },
    });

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

    const handleToggleSubcategory = (subId: number, subName: string) => {
        const exists = selectedSubcategories.find((s) => s.id === subId);
        if (exists) {
            setSelectedSubcategories((prev) =>
                prev.filter((s) => s.id !== subId),
            );
        } else {
            if (selectedSubcategories.length >= MAX_SUBCATEGORIES) {
                setShowLimitAlert(true);
                return;
            }
            setSelectedSubcategories((prev) => [
                ...prev,
                { id: subId, name: subName },
            ]);
        }
    };

    // Função para aplicar sufixo de gênero ao nome da subcategoria
    const getDisplayName = (
        subcategoryName: string,
        metadata?: SubcategoryMetadata,
    ) => {
        if (!user?.gender) return subcategoryName;
        return applyGenderSuffix(subcategoryName, user.gender, metadata);
    };

    const CategoryTabs = () => (
        <HStack flexWrap="wrap" gap="$2" mb="$2">
            <Pressable
                px="$4"
                py="$2"
                rounded="$full"
                alignItems="center"
                justifyContent="center"
                shadowColor="#000"
                shadowOffset={{ width: 0, height: 1 }}
                shadowOpacity={0.05}
                shadowRadius={1.5}
                key="Todos"
                onPress={() => setCategory("Todos")}
                bg={category === "Todos" ? "#00A8FF25" : "$gray100"}
            >
                <Text
                    size="xs"
                    fontFamily="$Inter_400Regular"
                    color={
                        category === "Todos" ? "$primaryDefault" : "$gray800"
                    }
                >
                    Todos
                </Text>
            </Pressable>
            {categories?.map((cat) => (
                <Pressable
                    key={cat.id}
                    onPress={() => setCategory(cat.name)}
                    bg={category === cat.name ? "#00A8FF25" : "$gray100"}
                    px="$3"
                    py="$2"
                    borderRadius="$full"
                >
                    <Text
                        size="xs"
                        fontFamily="$Inter_400Regular"
                        color={
                            category === cat.name
                                ? "$primaryDefault"
                                : "$gray800"
                        }
                    >
                        {cat.name}
                    </Text>
                </Pressable>
            ))}
        </HStack>
    );

    const SubcategoryList = () => {
        const filteredSubs = getFilteredSubcategories();
        const grouped: Record<string, Subcategory[]> = {};
        filteredSubs.forEach((sub) => {
            if (!grouped[sub.category]) grouped[sub.category] = [];
            grouped[sub.category].push(sub);
        });
        return (
            <VStack space="md">
                {Object.entries(grouped).map(([cat, subs]) => (
                    <VStack key={cat} space="sm" mb="$4">
                        <Divider />
                        <HStack alignItems="center" space="sm">
                            <TitleInfo title={cat} />
                        </HStack>
                        {subs.map((sub) => {
                            const isSelected = selectedSubcategories.some(
                                (s) => s.id === sub.id,
                            );
                            const disabled =
                                !isSelected &&
                                selectedSubcategories.length >=
                                    MAX_SUBCATEGORIES;
                            return (
                                <Pressable
                                    key={sub.id}
                                    onPress={() =>
                                        handleToggleSubcategory(
                                            sub.id,
                                            sub.name,
                                        )
                                    }
                                    py="$2"
                                    opacity={disabled ? 0.5 : 1}
                                >
                                    <HStack
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Text
                                            size="md"
                                            fontFamily="$Inter_400Regular"
                                            color={
                                                disabled
                                                    ? "$gray500"
                                                    : "$gray800"
                                            }
                                        >
                                            {getDisplayName(
                                                sub.name,
                                                sub.metadata,
                                            )}
                                        </Text>
                                        <Box
                                            width="$5"
                                            height="$5"
                                            borderRadius="$full"
                                            borderWidth={2}
                                            borderColor={
                                                isSelected
                                                    ? "$primaryDefault"
                                                    : "$gray300"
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

    // Se o usuário não tem gênero definido, não renderizar a tela
    if (user && !user.gender) {
        return null;
    }

    return (
        <BaseContainer>
            <HeaderContainer title="Categorias e Subcategorias" />
            <VStack flex={1} gap="$2" pt="$6">
                <Input
                    w="100%"
                    variant="rounded"
                    bgColor="$gray100"
                    size="md"
                    borderWidth={0}
                    alignItems="center"
                >
                    <InputSlot bgColor="$gray100" pl="$5">
                        <InputIcon>
                            <Search size={18} color={Colors.gray400} />
                        </InputIcon>
                    </InputSlot>
                    <InputField
                      pl="$3"
                      bgColor="$gray100"
                      placeholder="Pesquisar"
                      fontFamily="$Inter_400Regular"
                      placeholderTextColor={Colors.gray400}
                      size="md"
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
                                <X size={20} color={Colors.gray800} />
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
                    {isLoadingCategories ? (
                        <CategoriesSkeleton />
                    ) : (
                        <SubcategoryList />
                    )}
                </ScrollView>

                {selectedSubcategories.length > 0 && (
                    <VStack
                        bg="$gray100"
                        p="$4"
                        borderRadius="$lg"
                        mt="$2"
                        mb="$2"
                    >
                        <Text size="sm" fontWeight="$Inter_600SemiBold" mb="$2">
                            Subcategorias selecionadas (
                            {selectedSubcategories.length}/{MAX_SUBCATEGORIES}):
                        </Text>
                        <VStack space="sm">
                            {selectedSubcategories.map((sub, index) => {
                                // Encontrar a subcategoria original para obter o metadata
                                const originalSub =
                                    getFilteredSubcategories().find(
                                        (s) => s.id === sub.id,
                                    );
                                return (
                                    <HStack
                                        key={sub.id}
                                        justifyContent="space-between"
                                        alignItems="center"
                                    >
                                        <Text
                                            size="sm"
                                            fontWeight="$Inter_500Medium"
                                            
                                        >
                                            {index + 1} -{" "}
                                            {getDisplayName(
                                                sub.name,
                                                originalSub?.metadata,
                                            )}
                                        </Text>
                                        <Pressable
                                            onPress={() =>
                                                handleToggleSubcategory(
                                                    sub.id,
                                                    sub.name,
                                                )
                                            }
                                        >
                                            <Text
                                                size="sm"
                                                color="$primaryDefault"
                                                fontFamily="$Inter_400regular"
                                            >
                                                Remover
                                            </Text>
                                        </Pressable>
                                    </HStack>
                                );
                            })}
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
                            categories: selectedSubcategories.map((s) => s.id),
                        })
                    }
                >
                    {isPending ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <ButtonText
                            size="lg"
                            fontFamily="Inter_600SemiBold"
                            textAlign="center"
                        >
                            Salvar
                        </ButtonText>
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
                            <HStack
                                space="sm"
                                alignItems="center"
                                justifyContent="center"
                                mr="$8"
                            >
                                <Box bg="$red100" p="$2" borderRadius="$full">
                                    <AlertCircle
                                        size={20}
                                        color={Colors.red600}
                                    />
                                </Box>
                                <Text
                                    size="md"
                                    fontFamily="$Inter_600SemiBold"
                                    color="$gray900"
                                >
                                    Limite atingido
                                </Text>
                            </HStack>
                            <Text
                                size="sm"
                                fontFamily="$Inter_400Regular"
                                textAlign="justify"
                                color="$gray700"
                            >
                                Você já selecionou {MAX_SUBCATEGORIES}{" "}
                                subcategorias. Remova alguma antes de adicionar
                                uma nova.
                            </Text>
                            <Button
                                variant="solid"
                                bg="$primaryDefault"
                                borderRadius="$3xl"
                                py="$2"
                                alignSelf="flex-end"
                                mt="$2"
                                onPress={() => setShowLimitAlert(false)}
                            >
                                <ButtonText
                                    size="lg"
                                    textAlign="center"
                                    color="$white"
                                    fontFamily="$Inter_600SemiBold"
                                >
                                    Entendi
                                </ButtonText>
                            </Button>
                        </VStack>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </BaseContainer>
    );
}
