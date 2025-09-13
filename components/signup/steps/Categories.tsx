import { memo, useState, useEffect } from "react";


import { useTranslation } from "react-i18next";

import { Title, Paragraph, Heading, Description } from "@/components/typography";

import {
    fetchCategories,
    SubcategoryMetadata,
    Subcategory,
} from "@/connection/category/CategoryConnection";

import {
    HStack,
    VStack,
    Divider,
    Input,
    InputSlot,
    InputIcon,
    InputField,
    AlertDialog,
    AlertDialogBackdrop,
    AlertDialogContent,
    ButtonText,
    Box,
    Pressable,
    ScrollView,
    Text,
} from "@/gluestackComponents";

import { useQuery } from "@tanstack/react-query";

import { Check, Search, X, AlertCircle } from "lucide-react-native";

import { useFormContext } from "react-hook-form";
import { useSignupStore } from "@/stores/signupStore";

import { Colors } from "@/constants/Colors";

import { Button } from "@/components/ui/Button";

import { applyGenderSuffix } from "@/utils/genderUtils";

const MAX_SUBCATEGORIES = 4;

export const StepCategories = memo(() => {
    const {
        setValue,
        formState: { errors },
        watch,
    } = useFormContext();
    const { t } = useTranslation();
    const { values: savedValues } = useSignupStore();

    const [category, setCategory] = useState<string>("Todos");
    const [selectedSubcategories, setSelectedSubcategories] = useState<
        { id: number; name: string }[]
    >([]);
    const [showLimitAlert, setShowLimitAlert] = useState(false);
    const [search, setSearch] = useState("");
    const [isInitialized, setIsInitialized] = useState(false);

    const { data: categories, isLoading: isLoadingCategories } = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories,
    });

    useEffect(() => {
        // Carregar dados salvos da store apenas uma vez na inicialização
        if (
            !isInitialized &&
            savedValues.categories &&
            savedValues.categories.length > 0 &&
            categories
        ) {
            const savedCategoryIds = savedValues.categories;
            const allSubs = categories.flatMap((cat) =>
                cat.subcategories.map((sub) => ({
                    id: sub.id,
                    name: sub.name,
                    category: cat.name,
                })),
            );

            const savedSubcategories = allSubs.filter((sub) =>
                savedCategoryIds.includes(sub.id),
            );

            setSelectedSubcategories(savedSubcategories);
            setIsInitialized(true);
        }
    }, [savedValues.categories, categories, isInitialized]);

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

    const userGender = watch("gender");

    const getDisplayName = (
        subcategoryName: string,
        metadata?: SubcategoryMetadata,
    ) => {
        if (!userGender) return subcategoryName;
        return applyGenderSuffix(subcategoryName, userGender, metadata);
    };

    useEffect(() => {
        // Atualizar o form apenas quando necessário, com debounce
        const timeoutId = setTimeout(() => {
            setValue(
                "categories",
                selectedSubcategories.map((s) => s.id),
            );
        }, 100);

        return () => clearTimeout(timeoutId);
    }, [selectedSubcategories, setValue]);

    const CategoryTabs = () => (
        <HStack flexWrap="wrap" gap="$2" mb="$2">
            <Pressable
                key="Todos"
                onPress={() => setCategory("Todos")}
                bg={category === "Todos" ? "#00A8FF25" : "$gray100"}
                px="$3"
                py="$2"
                borderRadius="$full"
            >
                <Text
                    size="xs"
                    fontFamily="$Inter_500Medium"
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
                    px="$4"
                    py="$2"
                    rounded="$full"
                    alignItems="center"
                    justifyContent="center"
                    shadowColor="#000"
                    shadowOffset={{ width: 0, height: 1 }}
                    shadowOpacity={0.05}
                    shadowRadius={1.5}
                >
                    <Text
                        size="xs"
                        fontFamily="$Inter_500Medium"
                        color={
                            category === cat.name
                                ? "$primaryDefault"
                                : "$gray500"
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
                            <Title>{cat} </Title>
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
                                        <Paragraph
                                            size="md"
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
                                        </Paragraph>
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
                                            backgroundColor={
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

    return (
        <VStack space="md" flex={1}>
            <VStack space="sm">
                <Heading size="2xl">{t("Categorias e Subcategorias")}</Heading>
                <Paragraph>
                    Selecione pelo menos uma subcategoria que melhor represente
                    você
                </Paragraph>
            </VStack>
            {errors.categories && (
                <Text size="sm" color="$red500" fontFamily="$Inter_400Regular">
                    {errors.categories?.message &&
                        typeof errors.categories.message === "string" && (
                            <Text color="$negative" fontSize="$md" mt="-$2">
                                {errors.categories.message}
                            </Text>
                        )}
                </Text>
            )}

            <Input
                w="100%"
                variant="rounded"
                bgColor="$gray100"
                size="md"
                borderWidth={0}
                alignItems="center"
            >
                <InputSlot pl="$5" alignItems="center">
                    <InputIcon>
                        <Search size={18} color={Colors.gray400} />
                    </InputIcon>
                </InputSlot>
                <InputField
                    pl="$3"
                    bgColor="$gray100"
                    placeholder="Pesquisar subcategoria..."
                    placeholderTextColor="$gray400"
                    size="md"
                    value={search}
                    onChangeText={setSearch}
                />
                {search.trim() !== "" && (
                    <InputSlot pr="$3" pt="$1" onPress={() => setSearch("")}>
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
                    <VStack space="md">
                        {[1, 2, 3].map((i) => (
                            <VStack key={i} space="sm">
                                <Divider />
                                <HStack space="sm">
                                    <Box
                                        w="$4"
                                        h="$4"
                                        bg="$gray200"
                                        borderRadius="$sm"
                                    />
                                    <Text size="sm" color="$gray400">
                                        Carregando...
                                    </Text>
                                </HStack>
                                {[1, 2, 3].map((j) => (
                                    <HStack
                                        key={j}
                                        justifyContent="space-between"
                                        py="$2"
                                    >
                                        <Box
                                            w="$32"
                                            h="$4"
                                            bg="$gray200"
                                            borderRadius="$sm"
                                        />
                                        <Box
                                            w="$5"
                                            h="$5"
                                            bg="$gray200"
                                            borderRadius="$full"
                                        />
                                    </HStack>
                                ))}
                            </VStack>
                        ))}
                    </VStack>
                ) : (
                    <SubcategoryList />
                )}
            </ScrollView>

            {selectedSubcategories.length > 0 && (
                <VStack bg="$gray100" p="$4" borderRadius="$lg" mt="$2" mb="$2">
                    <Paragraph size="sm" mb="$2">
                        Subcategorias selecionadas (
                        {selectedSubcategories.length}/{MAX_SUBCATEGORIES}):
                    </Paragraph>
                    <VStack space="sm">
                        {selectedSubcategories.map((sub, index) => {
                            const originalSub = getFilteredSubcategories().find(
                                (s) => s.id === sub.id,
                            );
                            return (
                                <HStack
                                    key={sub.id}
                                    justifyContent="space-between"
                                    alignItems="center"
                                >
                                    <Paragraph size="sm">
                                        {index + 1} -{" "}
                                        {getDisplayName(
                                            sub.name,
                                            originalSub?.metadata,
                                        )}
                                    </Paragraph>
                                    <Pressable
                                        onPress={() =>
                                            handleToggleSubcategory(
                                                sub.id,
                                                sub.name,
                                            )
                                        }
                                    >
                                        <Paragraph size="sm">Remover</Paragraph>
                                    </Pressable>
                                </HStack>
                            );
                        })}
                    </VStack>
                </VStack>
            )}

            {showLimitAlert && (
                <AlertDialog
                    isOpen={showLimitAlert}
                    onClose={() => setShowLimitAlert(false)}
                >
                    <AlertDialogBackdrop />
                    <AlertDialogContent
                        bg="$white"
                        borderRadius={20}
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
        </VStack>
    );
});

StepCategories.displayName = "StepCategories";
