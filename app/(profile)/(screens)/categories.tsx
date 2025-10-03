import { useState, useEffect, useMemo } from "react";
import { ActivityIndicator } from "react-native";

import { Heading, Paragraph, Title, TabText } from "@/components/typography";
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
  // Selects
  Select,
  SelectTrigger,
  SelectInput,
  SelectIcon,
  SelectPortal,
  SelectBackdrop,
  SelectContent,
  SelectDragIndicator,
  SelectDragIndicatorWrapper,
  SelectItem,
} from "@/gluestackComponents";

import { Check, Search, X, AlertCircle, ChevronDown, Plus } from "lucide-react-native";

import { useAuth } from "@/Context/AuthProvider";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { updateProfile } from "@/connection/auth/UserConnection";
import {
  fetchCategories,
  createSubcategory, // mantém a criação no backend
  Subcategory,
  SubcategoryMetadata,
} from "@/connection/category/CategoryConnection";

import CategoriesSkeleton from "@/components/config/CategoriesSkeleton";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";
import { toast } from "burnt";
import { applyGenderSuffix } from "@/utils/genderUtils";

const MAX_SUBCATEGORIES = 4;

export default function CategoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();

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

  // --- Seção de criação ---
  const [addCategoryId, setAddCategoryId] = useState<number | null>(null);
  const [newSubName, setNewSubName] = useState<string>("");

  const { mutate: updateUserProfile, isPending } = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
      toast({ title: "Categorias atualizadas com sucesso", duration: 2000 });
      router.replace(`/(profile)/${user?.uuid}`);
    },
    onError: (e) => {
      console.log(e);
      toast({ title: "Erro ao atualizar categorias", duration: 2000 });
    },
  });

  const {
    mutate: mutateCreateSubcategory,
    isPending: isCreating,
  } = useMutation({
    mutationFn: async (payload: { categoryId: number; name: string }) => {
      return await createSubcategory(payload);
    },
    onSuccess: async (created: any) => {
      // garante dados frescos para localizar a sub criada
      await queryClient.refetchQueries({ queryKey: ["categories"] });

      const createdId: number | undefined = created?.id ?? created?.data?.id;
      const createdName: string | undefined = created?.name ?? created?.data?.name;

      const safeAdd = (id: number, name: string) => {
        setSelectedSubcategories((prev) => {
          if (prev.some((s) => s.id === id)) return prev;
          if (prev.length >= MAX_SUBCATEGORIES) {
            setShowLimitAlert(true);
            return prev;
          }
          return [...prev, { id, name }];
        });
        setNewSubName("");

        // avisos
        toast({ title: "Subcategoria criada e adicionada.", duration: 1800 });
        toast({
          title:
            "Subcategoria enviada para aprovação. Até lá, exibiremos apenas a categoria correspondente no seu perfil.",
          duration: 2800,
        });
      };

      if (createdId && createdName) {
        safeAdd(createdId, createdName);
        return;
      }

      const fresh =
        queryClient.getQueryData<any>(["categories"]) as
          | { id: number; name: string; subcategories: Subcategory[] }[]
          | undefined;

      const cat = fresh?.find((c) => c.id === addCategoryId);
      const found = cat?.subcategories.find(
        (s) => s.name.toLowerCase().trim() === newSubName.toLowerCase().trim(),
      );

      if (found) {
        safeAdd(found.id, found.name);
      } else {
        toast({
          title: "Subcategoria criada. Tente novamente em instantes.",
          duration: 2500,
        });
      }
    },
    onError: (e: any) => {
      console.log("createSubcategory error", e);
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Não foi possível criar a subcategoria.";
      toast({ title: msg, duration: 2500 });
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
      setSelectedSubcategories((prev) => prev.filter((s) => s.id !== subId));
    } else {
      if (selectedSubcategories.length >= MAX_SUBCATEGORIES) {
        setShowLimitAlert(true);
        return;
      }
      setSelectedSubcategories((prev) => [...prev, { id: subId, name: subName }]);
    }
  };

  const getDisplayName = (subcategoryName: string, metadata?: SubcategoryMetadata) => {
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
        bg={category === "Todos" ? "$primaryLight" : "$gray100"}
      >
        <TabText color={category === "Todos" ? "$primaryDefault" : ""}>Todos</TabText>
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
          <TabText color={category === cat.name ? "$primaryDefault" : ""}>
            {cat.name}
          </TabText>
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
              <Title>{cat}</Title>
            </HStack>
            {subs.map((sub) => {
              const isSelected = selectedSubcategories.some((s) => s.id === sub.id);
              const disabled = !isSelected && selectedSubcategories.length >= MAX_SUBCATEGORIES;
              return (
                <Pressable
                  key={sub.id}
                  onPress={() => handleToggleSubcategory(sub.id, sub.name)}
                  py="2"
                  opacity={disabled ? 0.5 : 1}
                >
                  <HStack justifyContent="space-between" alignItems="center">
                    <Paragraph size="sm" color={disabled ? "$gray400" : ""}>
                      {getDisplayName(sub.name, sub.metadata)}
                    </Paragraph>
                    <Box
                      width="$5"
                      height="$5"
                      borderRadius="$full"
                      borderWidth={2}
                      borderColor={isSelected ? "$primaryDefault" : "$gray300"}
                      bg={isSelected ? "$primaryDefault" : "transparent"}
                      alignItems="center"
                      justifyContent="center"
                    >
                      {isSelected && <Check size={12} color="white" />}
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

  // Options para select de categoria (na criação)
  const categoryOptions = useMemo(
    () =>
      (categories ?? []).map((c) => ({
        label: c.name,
        value: String(c.id),
      })),
    [categories],
  );

  const selectedCategoryObj = useMemo(
    () => (addCategoryId ? categories?.find((c) => c.id === addCategoryId) : undefined),
    [addCategoryId, categories],
  );

  const canAddMore = selectedSubcategories.length < MAX_SUBCATEGORIES;

  const handleCreateNew = () => {
    if (!canAddMore) {
      setShowLimitAlert(true);
      return;
    }
    const name = newSubName.trim();
    if (!addCategoryId) {
      toast({ title: "Escolha uma categoria primeiro.", duration: 2000 });
      return;
    }
    if (!name) {
      toast({ title: "Digite o nome da nova subcategoria.", duration: 2000 });
      return;
    }

    // Evita duplicar localmente (na categoria escolhida)
    const existsLocal =
      selectedCategoryObj?.subcategories.some(
        (s) => s.name.toLowerCase().trim() === name.toLowerCase(),
      ) ?? false;

    if (existsLocal) {
      toast({ title: "Essa subcategoria já existe nessa categoria.", duration: 2000 });
      return;
    }

    // Backend
    mutateCreateSubcategory({ categoryId: addCategoryId, name });
  };

  if (user && !user.gender) return null;

  return (
    <BaseContainer>
      <HeaderContainer title="Categorias e Subcategorias" />
      <VStack flex={1} gap="$2" pt="$6">
        <Input w="100%" variant="rounded" bgColor="$gray100" size="md" borderWidth={0} alignItems="center">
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
            <InputSlot pr="$3" pt="$1" onPress={() => setSearch("")}>
              <InputIcon>
                <X size={20} color={Colors.gray800} />
              </InputIcon>
            </InputSlot>
          )}
        </Input>

        <CategoryTabs />

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }} flex={1}>
          {isLoadingCategories ? <CategoriesSkeleton /> : <SubcategoryList />}

          {/* =================== SEÇÃO: CRIAR NOVA SUBCATEGORIA =================== */}
          <VStack mt="$4" p="$4" bg="$gray100" borderRadius="$lg" gap="$3">
            <Heading size="md">Adicionar subcategorias</Heading>
            <Paragraph size="sm" color="$gray600">
              Selecione a categoria e crie uma nova subcategoria.
            </Paragraph>

            {/* Select de Categoria */}
            <VStack gap="$2">
              <Text size="sm" fontFamily="$Inter_600SemiBold" color="$gray800">Categoria</Text>
              <Select
                selectedValue={addCategoryId ? String(addCategoryId) : undefined}
                onValueChange={(val: string) => {
                  const parsed = Number(val);
                  setAddCategoryId(Number.isNaN(parsed) ? null : parsed);
                }}
              >
                <SelectTrigger variant="rounded" size="md" bg="$white" borderColor="$gray300">
                  <SelectInput placeholder="Selecione uma categoria" />
                  <SelectIcon as={ChevronDown} />
                </SelectTrigger>
                <SelectPortal>
                  <SelectBackdrop style={{ backgroundColor: "rgba(0,0,0,0.25)" }} />
                  <SelectContent
                    bg="$white"
                    borderRadius="$2xl"
                    borderWidth={1}
                    borderColor="$gray200"
                    elevation={6}
                    style={{ maxHeight: 360 }}
                  >
                    <SelectDragIndicatorWrapper>
                      <SelectDragIndicator />
                    </SelectDragIndicatorWrapper>

                    {categoryOptions.map((opt) => (
                      <SelectItem key={opt.value} label={opt.label} value={opt.value} />
                    ))}
                  </SelectContent>
                </SelectPortal>
              </Select>
            </VStack>

            {/* Criar nova subcategoria (única opção agora) */}
            <VStack gap="$2" opacity={addCategoryId ? 1 : 0.6}>
              <Text size="sm" fontFamily="$Inter_600SemiBold" color="$gray800">Nova subcategoria</Text>
              <Input variant="rounded" size="md" bg="$white" borderColor="$gray300" isDisabled={!addCategoryId || !canAddMore}>
                <InputField
                  value={newSubName}
                  onChangeText={setNewSubName}
                  placeholder="Digite o nome da nova subcategoria"
                  autoCapitalize="sentences"
                  maxLength={50}
                />
              </Input>
              <HStack justifyContent="flex-end">
                <Button
                  size="md"
                  variant="solid"
                  action="primary"
                  onPress={handleCreateNew}
                  isDisabled={!addCategoryId || !canAddMore || !newSubName.trim() || isCreating}
                >
                  {isCreating ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Plus size={16} color="#fff" />
                      <ButtonText fontFamily="$Inter_600SemiBold">Criar e adicionar</ButtonText>
                    </>
                  )}
                </Button>
              </HStack>

              {!canAddMore && (
                <Paragraph size="xs" color="$red600">
                  Você já atingiu o limite de {MAX_SUBCATEGORIES} subcategorias.
                </Paragraph>
              )}
            </VStack>
          </VStack>
          {/* =================== FIM SEÇÃO =================== */}
        </ScrollView>

        {selectedSubcategories.length > 0 && (
          <VStack bg="$gray100" p="$4" borderRadius="$lg" mt="$2" mb="$2">
            <Paragraph size="sm" weight="semibold" color="$gray600" mb="$2">
              Subcategorias selecionadas ({selectedSubcategories.length}/{MAX_SUBCATEGORIES}):
            </Paragraph>
            <VStack space="sm">
              {selectedSubcategories.map((sub, index) => {
                const originalSub = getFilteredSubcategories().find((s) => s.id === sub.id);
                return (
                  <HStack key={sub.id} justifyContent="space-between" alignItems="center">
                    <Paragraph size="sm" weight="medium" color="$gray600">
                      {index + 1} - {getDisplayName(sub.name, originalSub?.metadata)}
                    </Paragraph>
                    <Pressable onPress={() => handleToggleSubcategory(sub.id, sub.name)}>
                      <Paragraph size="sm" color="$primaryDefault">Remover</Paragraph>
                    </Pressable>
                  </HStack>
                );
              })}
            </VStack>
          </VStack>
        )}

        <Button
          mt="$2"
          mb="$2"
          variant="solid"
          action="primary"
          onPress={() => {
            updateUserProfile({
              categories: selectedSubcategories.map((s) => s.id),
            });
          }}
        >
          {isPending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <ButtonText  fontFamily="Inter_600SemiBold" textAlign="center">
              Salvar
            </ButtonText>
          )}
        </Button>
      </VStack>

      {/* Alerta de limite atingido */}
      {showLimitAlert && (
        <AlertDialog isOpen={showLimitAlert} onClose={() => setShowLimitAlert(false)}>
          <AlertDialogBackdrop />
          <AlertDialogContent bg="$white" borderRadius={20} maxWidth="90%" width={300}>
            <VStack space="md" p="$4">
              <HStack space="sm" alignItems="center" justifyContent="center" mr="$8">
                <Box bg="$red100" p="$2" borderRadius="$full">
                  <AlertCircle size={20} color={Colors.red600} />
                </Box>
                <Text size="md" fontFamily="$Inter_600SemiBold" color="$gray900">
                  Limite atingido
                </Text>
              </HStack>
              <Text size="sm" fontFamily="$Inter_400Regular" textAlign="justify" color="$gray700">
                Você já selecionou {MAX_SUBCATEGORIES} subcategorias. Remova alguma antes de adicionar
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
                <ButtonText  textAlign="center" color="$white" fontFamily="$Inter_600SemiBold">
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
