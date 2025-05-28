import { useState, useEffect } from "react";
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
  Button,
  ButtonText,
  Box,
  ScrollView,
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
} from "@/gluestackComponents";
import { Check, Search, X, AlertCircle } from "lucide-react-native";
import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import { useRouter } from "expo-router";
import { useAuth } from "@/Context/AuthProvider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "@/connection/auth/UserConnection";
import { toast } from "burnt";

const categoriesMap = {
  Moda: ["Estilista", "Costureira", "Modelo", "Designer de Moda"],
  Tecnologia: ["Desenvolvedor", "Analista de Sistemas", "DevOps", "UX/UI Designer", "Product Manager"],
  Esporte: ["Atleta", "Treinador", "Fisioterapeuta", "Nutricionista Esportivo"],
  Empresarial: ["Consultor", "Empreendedor", "Gestor", "Analista Financeiro", "Marketing"],
  Saúde: ["Médico", "Enfermeiro", "Psicólogo", "Nutricionista", "Fisioterapeuta"],
  Arte: ["Pintor", "Músico", "Ator", "Escritor", "Fotógrafo"],
  Educação: ["Professor", "Pedagogo", "Tutor", "Pesquisador"],
  Religião: ["Líder Religioso", "Teólogo", "Missionário", "Conselheiro Espiritual"],
};

const MAX_SUBCATEGORIES = 4;

const allCategories = ["Todos", ...Object.keys(categoriesMap)];

export default function CategoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Todos");
  const [selectedSubcategories, setSelectedSubcategories] = useState(user?.subcategories || []);
  const [showLimitAlert, setShowLimitAlert] = useState(false);

  // Gravação correta, igual seu padrão
  const { mutate: updateUserProfile, isLoading } = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
      toast({ title: "Categorias atualizadas com sucesso", duration: 2000 });
      router.back();
    },
  });

  // Montar lista de subcategorias para exibir (busca, filtro)
  const getFilteredSubcategories = () => {
    let cats = Object.entries(categoriesMap);
    if (category !== "Todos") {
      cats = cats.filter(([cat]) => cat === category);
    }
    let allSubs = cats.flatMap(([cat, subs]) =>
      subs.map((sub) => ({
        category: cat,
        subcategory: sub,
      }))
    );
    if (search.trim()) {
      allSubs = allSubs.filter(({ subcategory }) =>
        subcategory.toLowerCase().includes(search.trim().toLowerCase())
      );
    }
    return allSubs;
  };

  // Limite de seleção de subcategorias
  const handleToggleSubcategory = (sub) => {
    if (selectedSubcategories.includes(sub)) {
      setSelectedSubcategories((prev) => prev.filter((s) => s !== sub));
    } else {
      if (selectedSubcategories.length >= MAX_SUBCATEGORIES) {
        setShowLimitAlert(true);
        return;
      }
      setSelectedSubcategories((prev) => [...prev, sub]);
    }
  };

  // Tabs de categoria
  const CategoryTabs = () => (
    <HStack flexWrap="wrap" gap="$2" mb="$2">
      {allCategories.map((cat) => (
        <Pressable
          key={cat}
          onPress={() => setCategory(cat)}
          bg={category === cat ? "#00A8FF" : "#E5E7EB"}
          px="$3"
          py="$1"
          borderRadius="$full"
        >
          <Text color={category === cat ? "#fff" : "#111"}>{cat}</Text>
        </Pressable>
      ))}
    </HStack>
  );

  // Lista de subcategorias agrupadas por categoria
  const SubcategoryList = () => {
    const filteredSubs = getFilteredSubcategories();
    
    // Agrupar por categoria
    const grouped = {};
    filteredSubs.forEach(({ category, subcategory }) => {
      if (!grouped[category]) grouped[category] = [];
      grouped[category].push(subcategory);
    });

    return (
      <VStack space="md">
        {Object.entries(grouped).map(([cat, subs]) => (
          <VStack key={cat} space="sm" mb="$4">
            <Text fontSize={17} fontWeight="$bold" color="$gray800" mb="$1">
              {cat}
            </Text>
            <Divider />
            {subs.map((sub) => {
              const isSelected = selectedSubcategories.includes(sub);
              const disabled = !isSelected && selectedSubcategories.length >= MAX_SUBCATEGORIES;
              return (
                <Pressable
                  key={sub}
                  onPress={() => handleToggleSubcategory(sub)}
                  py="$2"
                  opacity={disabled ? 0.5 : 1}
                >
                  <HStack justifyContent="space-between" alignItems="center">
                    <Text fontSize={15} color={disabled ? "$gray500" : "$gray800"}>
                      {sub}
                    </Text>
                    <Box
                      width="$5"
                      height="$5"
                      borderRadius="$full"
                      borderWidth={2}
                      borderColor={isSelected ? "$primaryDefault" : "$gray400"}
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

  return (
    <BaseContainer>
      <HeaderContainer title="Categorias e Subcategorias" />
      <VStack flex={1} px="$2" gap="$2" pt="$2">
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
            <InputSlot pr="$3" pt="$1" onPress={() => setSearch("")}>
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
              Subcategorias selecionadas ({selectedSubcategories.length}/{MAX_SUBCATEGORIES}):
            </Text>
            <VStack space="sm">
              {selectedSubcategories.map((subcategory, index) => (
                <HStack key={subcategory} justifyContent="space-between" alignItems="center">
                  <Text fontSize={15} fontWeight="$medium">
                    {index + 1}- {subcategory}
                  </Text>
                  <Pressable onPress={() => handleToggleSubcategory(subcategory)}>
                    <Text fontSize={14} color="$primaryDefault">Remover</Text>
                  </Pressable>
                </HStack>
              ))}
            </VStack>
          </VStack>
        )}

        {/* Botão de salvar */}
        <Button
          size="xl"
          mt="$2"
          mb="$2"
          variant="solid"
          action="primary"
          isLoading={isLoading}
          onPress={() =>
            updateUserProfile({ subcategories: selectedSubcategories })
          }
        >
          <ButtonText textAlign="center">Salvar</ButtonText>
        </Button>
      </VStack>

      {/* Alerta de limite atingido */}
      {showLimitAlert && (
        <AlertDialog isOpen={showLimitAlert} onClose={() => setShowLimitAlert(false)}>
          <AlertDialogBackdrop />
          <AlertDialogContent bg="$white" borderRadius="$xl" maxWidth="90%" width={300}>
            <VStack space="md" p="$4">
              <HStack space="sm" alignItems="center">
                <Box bg="$primaryLighter" p="$2" borderRadius="$full">
                  <AlertCircle size={24} color="$primaryDefault" />
                </Box>
                <Text fontSize={18} fontWeight="$bold" color="$gray900">
                  Limite atingido
                </Text>
              </HStack>
              <Text fontSize={16} color="$gray700">
                Você já selecionou {MAX_SUBCATEGORIES} subcategorias. Remova alguma antes de adicionar uma nova.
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

