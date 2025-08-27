import { useState, useEffect } from "react";
import { ScrollView, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router"; // 👈 add aqui
import {
  VStack,
  HStack,
  Input,
  InputSlot,
  InputField,
  InputIcon,
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionTitleText,
  AccordionContent,
  AccordionContentText,
  Divider,
  Pressable,
  Menu,
  Text,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import {
  Search,
  X,
  ChevronDown,
  ChevronUp,
  FilePlus2,
  FolderOpen,
} from "lucide-react-native";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Colors } from "@/constants/Colors";
import { CategoryTabs, Category } from "@/components/tabs/explore/CategoryTabs";
import { GoBack } from "@/components/ui/GoBack";

import {
  GetAllHelpScreens,
  GetHelpCategories,
  SearchHelpScreens,
  GetHelpScreensByCategory,
  IncrementHelpScreenClick,
  IHelpScreen,
} from "@/connection/help/HelpConnection";

// Modal de novo chamado (conforme combinado)
import { HelpNewTicket } from "@/components/tabs/config/help/HelpNewTicket";

// helper p/ normalizar strings (remove acentos e ignora caixa)
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export default function HelpScreen() {
  const router = useRouter();
  const { category: categoryParam } = useLocalSearchParams<{
    category?: string; // aceita "Doação", "doacao", etc.
  }>();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [helpData, setHelpData] = useState<IHelpScreen[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredItems, setFilteredItems] = useState<IHelpScreen[]>([]);
  const [loading, setLoading] = useState(true);
  const [clickCounts, setClickCounts] = useState<{ [key: string]: number }>({});
  const [countedIds, setCountedIds] = useState<Set<string>>(new Set());
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [initialCategoryApplied, setInitialCategoryApplied] = useState(false); // 👈 novo

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [helpScreens, categoriesData] = await Promise.all([
          GetAllHelpScreens(),
          GetHelpCategories(),
        ]);

        setHelpData(helpScreens);

        const initialClickCounts: { [key: string]: number } = {};
        helpScreens.forEach((item) => {
          initialClickCounts[item.id.toString()] = item.click;
        });
        setClickCounts(initialClickCounts);

        const categoryOptions: Category[] = [
          { name: "Todos", filterName: "All" },
          ...categoriesData.map((cat) => ({
            name: cat,
            filterName: cat,
          })),
        ];
        setCategories(categoryOptions);
      } catch (error) {
        console.error("Error loading help data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // 👇 aplica a categoria vinda por query param assim que categorias estiverem disponíveis
  useEffect(() => {
    if (loading || initialCategoryApplied) return;

    if (categoryParam && categories.length > 0) {
      const wanted = normalize(String(categoryParam));
      const match = categories.find(
        (c) =>
          normalize(c.filterName) === wanted || normalize(c.name) === wanted
      );
      if (match) setCategory(match.filterName);
    }

    setInitialCategoryApplied(true);
  }, [loading, categories, categoryParam, initialCategoryApplied]);

  useEffect(() => {
    const filterData = async () => {
      try {
        let filtered: IHelpScreen[] = [];

        if (search.trim() !== "") {
          filtered = await SearchHelpScreens(search);
          if (category !== "All") {
            filtered = filtered.filter((item) => item.category === category);
          }
        } else if (category !== "All") {
          filtered = await GetHelpScreensByCategory(category);
        } else {
          filtered = helpData;
        }

        const sorted = [...filtered].sort((a, b) => {
          const clicksA = clickCounts[a.id.toString()] ?? a.click ?? 0;
          const clicksB = clickCounts[b.id.toString()] ?? b.click ?? 0;
          return clicksB - clicksA;
        });

        setFilteredItems(sorted);
      } catch (error) {
        console.error("Error filtering help data:", error);
        setFilteredItems([]);
      }
    };

    if (!loading) {
      filterData();
    }
  }, [search, category, clickCounts, helpData, loading]);

  // Conta clique somente quando um item é ABERTO e evita duplicar por sessão
  const handleAccordionValueChange = async (
    value: string | string[] | undefined
  ) => {
    if (!value) return;
    const id = Array.isArray(value) ? value[0] : value;
    if (!id) return;
    if (countedIds.has(id)) return;

    try {
      setClickCounts((prev) => ({
        ...prev,
        [id]: (prev[id] || 0) + 1,
      }));

      await IncrementHelpScreenClick(Number(id));

      setCountedIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    } catch (error) {
      console.error("Error incrementing click count:", error);
      setClickCounts((prev) => ({
        ...prev,
        [id]: Math.max((prev[id] || 1) - 1, 0),
      }));
    }
  };

  const LocalHeaderContainer = () => (
    <HStack justifyContent="space-between" alignItems="center">
      <GoBack onPress={() => router.back()} />
      <Text
        flex={1}
        textAlign="center"
        fontFamily="$Inter_500Medium"
        fontSize={16}
        color={Colors.gray800}
        lineHeight={24}
      >
        Ajuda
      </Text>
      <Menu
        placement="bottom right"
        bgColor="$white"
        rounded={12}
        py="$0"
        trigger={({ ...triggerProps }) => (
          <Pressable
            p="$2"
            borderRadius="full"
            alignItems="center"
            justifyContent="center"
            rounded={18}
            {...triggerProps}
          >
            <MaterialIcons name="support-agent" size={24} color={Colors.gray800} />
          </Pressable>
        )}
      >
        <Menu.Item
          onPress={() => setShowNewTicket(true)}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue="Abrir chamado"
        >
          <FilePlus2 size={16} color={Colors.gray800} />
          <Text ml="$3" fontSize={14} color="$black" fontWeight="$medium">
            Abrir chamado
          </Text>
        </Menu.Item>

        <Menu.Item
          onPress={() => router.push("/(config)/(app)/help/tickets")}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue="Meus chamados"
        >
          <FolderOpen size={16} color={Colors.gray800} />
          <Text ml="$3" fontSize={14} color="$black" fontWeight="$medium">
            Meus chamados
          </Text>
        </Menu.Item>
      </Menu>
    </HStack>
  );

  return (
    <BaseContainer>
      <LocalHeaderContainer />

      <VStack pt="$6" gap="$4">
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
            <InputSlot pr="$3" pt="$1" onPress={() => setSearch("")}>
              <InputIcon>
                <X size={20} color="#62656b" />
              </InputIcon>
            </InputSlot>
          )}
        </Input>

        <CategoryTabs
          categories={categories}
          selectedCategory={category}
          onSelectCategory={setCategory}
          type="lightBlue"
        />

        <ScrollView showsVerticalScrollIndicator={false} style={{ marginBottom: 160, marginTop: 16 }}>
          {loading ? (
            <Text textAlign="center" mt="$4" fontFamily="$Inter_400Regular">
              Carregando...
            </Text>
          ) : (
            <Accordion
              type="single"
              isCollapsible
              className="w-full"
              onValueChange={handleAccordionValueChange}
            >
              <VStack gap="$3">
                {filteredItems.map((item) => (
                  <VStack
                    key={item.id.toString()}
                    bgColor="$white"
                    rounded="$xl"
                    borderWidth={1}
                    borderColor="$gray200"
                    overflow="hidden"
                  >
                    <AccordionItem
                      value={item.id.toString()}
                      style={{ backgroundColor: "#fff" }}
                    >
                      <AccordionHeader>
                        <AccordionTrigger>
                          {({ isExpanded }) => (
                            <HStack
                              px="$4"
                              py="$3.5"
                              alignItems="center"
                              justifyContent="space-between"
                              width="100%"
                            >
                              <AccordionTitleText>{item.title}</AccordionTitleText>
                              {isExpanded ? (
                                <ChevronUp size={18} color={Colors.gray400} />
                              ) : (
                                <ChevronDown size={18} color={Colors.gray400} />
                              )}
                            </HStack>
                          )}
                        </AccordionTrigger>
                      </AccordionHeader>

                      <AccordionContent>
                        <VStack space="md" px="$4" py="$3">
                          <AccordionContentText>{item.body}</AccordionContentText>

                          {item.image && (
                            <Image
                              source={{ uri: item.image }}
                              alt="Imagem ilustrativa"
                              style={{
                                width: "100%",
                                height: 200,
                                borderRadius: 8,
                                marginTop: 8,
                              }}
                              resizeMode="cover"
                            />
                          )}
                        </VStack>
                      </AccordionContent>
                    </AccordionItem>
                  </VStack>
                ))}
              </VStack>
            </Accordion>
          )}
        </ScrollView>
      </VStack>

      {/* Modal: Abrir novo chamado */}
      <HelpNewTicket
        isOpen={showNewTicket}
        onClose={() => setShowNewTicket(false)}
      />
    </BaseContainer>
  );
}
