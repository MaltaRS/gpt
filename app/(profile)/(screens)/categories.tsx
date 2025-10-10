// app/(config)/(account)/CategoryScreen.tsx
import { useToken } from "@gluestack-style/react";
import { useState, useEffect } from "react";
import { useRouter } from "expo-router";

import { Paragraph, Title, TabText } from "@/components/typography";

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
  SubcategoryMetadata,
} from "@/connection/category/CategoryConnection";

import CategoriesSkeleton from "@/components/config/CategoriesSkeleton";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";

import { toast } from "burnt";
import { getSubcategoryLabel } from "@/utils/genderUtils";

const MAX_SUBCATEGORIES = 4;

export default function CategoryScreen() {
  // Pegamos os valores reais das cores (hex) para usar em ícones/placeholder etc.
  const [
    gray100,
    gray300,
    gray400,
    gray700,
    gray800,
    primaryDefault,
    primaryLight,
    red600,
    white,
  ] = useToken("colors", [
    "gray100",
    "gray300",
    "gray400",
    "gray700",
    "gray800",
    "primaryDefault",
    "primaryLight",
    "red600",
    "white",
  ]);

  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Redireciona para definir gênero se necessário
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
      : []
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
      router.replace(`/(profile)/${user?.uuid}`);
    },
    onError: (e) => {
      // eslint-disable-next-line no-console
      console.log(e);
      toast({
        title: "Erro ao atualizar categorias",
        duration: 2000,
      });
    },
  });

  // Filtra subcategorias por categoria e busca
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
      }))
    );
    if (search.trim()) {
      allSubs = allSubs.filter(({ name }) =>
        name.toLowerCase().includes(search.trim().toLowerCase())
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

  // Aplica flexão de gênero e (opcionalmente) artigos
  const getDisplayName = (
    subcategoryName: string,
    metadata?: SubcategoryMetadata,
    opts?: { withArticle?: boolean; capitalizeArticle?: boolean }
  ) => {
    if (!user?.gender) return subcategoryName;
    return getSubcategoryLabel(subcategoryName, user.gender, metadata, {
      withArticle: opts?.withArticle ?? false,
      capitalizeArticle: opts?.capitalizeArticle ?? false,
    });
  };

  const CategoryTabs = () => (
    <HStack flexWrap="wrap" gap="$2" mb="$2">
      <Pressable
        px="$4"
        py="$2"
        rounded="$full"
        alignItems="center"
        justifyContent="center"
        shadowColor="$black"
        shadowOffset={{ width: 0, height: 1 }}
        shadowOpacity={0.05}
        shadowRadius={1.5}
        key="Todos"
        onPress={() => setCategory("Todos")}
        bg={category === "Todos" ? "$primaryLight" : "$gray100"}
      >
        <TabText color={category === "Todos" ? "$primaryDefault" : ""}>
          Todos
        </TabText>
      </Pressable>
      {categories?.map((cat) => (
        <Pressable
          key={cat.id}
          onPress={() => setCategory(cat.name)}
          // Mantive o efeito “pill” com leve alpha do primary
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
      const key = (sub as any).category ?? "";
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(sub);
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
              const disabled =
                !isSelected && selectedSubcategories.length >= MAX_SUBCATEGORIES;

              return (
                <Pressable
                  key={sub.id}
                  onPress={() => handleToggleSubcategory(sub.id, sub.name)}
                  py="2"
                  opacity={disabled ? 0.5 : 1}
                >
                  <HStack justifyContent="space-between" alignItems="center">
                    <Paragraph size="md" color={disabled ? "$gray400" : ""}>
                      {getDisplayName(sub.name, sub.metadata /* sem artigo na lista */)}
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
                      {isSelected && <Check size={12} color={white} />}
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

  // Se o usuário não tem gênero definido, não renderiza (redireciona acima)
  if (user && !user.gender) {
    return null;
  }

  return (
    <BaseContainer>
      <HeaderContainer title="Categorias e Subcategorias" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
        flex={1}
      >
        <VStack flex={1} gap="$2" pt="$6">
          <Input w="100%" variant="rounded" bg="$gray100" size="md" borderWidth={0} alignItems="center">
            <InputSlot pl="$5" bg="$gray100">
              <InputIcon>
                <Search size={18} color={gray400} />
              </InputIcon>
            </InputSlot>

            <InputField
              pl="$3"
              bg="$gray100"
              placeholder="Pesquisar"
              fontFamily="$Inter_400Regular"
              placeholderTextColor={gray400}
              size="md"
              value={search}
              onChangeText={setSearch}
            />

            {search.trim() !== "" && (
              <Pressable onPress={() => setSearch("")}>
                <InputSlot pr="$3" pt="$1">
                  <InputIcon>
                    <X size={20} color={gray800} />
                  </InputIcon>
                </InputSlot>
              </Pressable>
            )}
          </Input>

          <CategoryTabs />

          {isLoadingCategories ? <CategoriesSkeleton /> : <SubcategoryList />}
        </VStack>
      </ScrollView>

      <VStack>
        <Button
          mt="$2"
          mb="$2"
          variant="solid"
          action="primary"
          isDisabled={isPending}
          onPress={() => {
            updateUserProfile({
              categories: selectedSubcategories.map((s) => s.id),
            });
          }}
        >
          <ButtonText textAlign="center">
            {isPending ? "Salvando..." : "Salvar"}
          </ButtonText>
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
                  <AlertCircle size={20} color={red600} />
                </Box>
                <Text size="md" fontFamily="$Inter_600SemiBold" color="$gray900">
                  Limite atingido
                </Text>
              </HStack>
              <Text size="sm" fontFamily="$Inter_400Regular" textAlign="justify" color="$gray700">
                Você já selecionou {MAX_SUBCATEGORIES} subcategorias. Remova alguma antes de adicionar uma nova.
              </Text>
              <Button
                size="md"
                variant="solid"
                mt="$2"
                onPress={() => setShowLimitAlert(false)}
              >
                <ButtonText textAlign="center">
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
