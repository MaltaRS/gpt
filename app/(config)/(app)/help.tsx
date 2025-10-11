import { useState, useEffect } from "react";
import { ScrollView, Image } from "react-native";
import { Paragraph, Title } from "@/components/typography";

import { SkeletonBox } from "@/components/ui/SkeletonBox";

import { useRouter, useLocalSearchParams } from "expo-router";
import {
  Accordion,
  AccordionContent,
  AccordionContentText,
  AccordionHeader,
  AccordionItem,
  AccordionTitleText,
  AccordionTrigger,
  HStack,
  Input,
  InputField,
  InputIcon,
  InputSlot,
  Menu,
  Pressable,
  Text,
  VStack,
  Icon,
  Box,
} from "@/gluestackComponents";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { Search, X, ChevronDown, ChevronUp, FilePlus2, FolderOpen } from "lucide-react-native";
import { BaseContainer } from "@/components/ui/BaseContainer";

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
import * as Zendesk from "react-native-zendesk-messaging";
import { HelpNewTicket } from "@/components/tabs/config/help/HelpNewTicket";
import { useTranslation } from "react-i18next";

export default function HelpScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { category: prefCategoryParam } = useLocalSearchParams<{ category?: string }>();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [helpData, setHelpData] = useState<IHelpScreen[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredItems, setFilteredItems] = useState<IHelpScreen[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(true);
  const [clickCounts, setClickCounts] = useState<{ [key: string]: number }>({});
  const [countedIds, setCountedIds] = useState<Set<string>>(new Set());
  const [showNewTicket, setShowNewTicket] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [helpScreens, categoriesData] = await Promise.all([GetAllHelpScreens(), GetHelpCategories()]);

        setHelpData(helpScreens);

        const initialClickCounts: { [key: string]: number } = {};
        helpScreens.forEach((item) => {
          initialClickCounts[item.id.toString()] = item.click;
        });
        setClickCounts(initialClickCounts);

        const categoryOptions: Category[] = [
          { name: t("help.categories.all", "Todos"), filterName: "All" },
          ...categoriesData.map((cat) => ({ name: cat, filterName: cat })),
        ];
        setCategories(categoryOptions);
      } catch (error) {
        console.error("Error loading help data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [t]);

  useEffect(() => {
    if (!loading && prefCategoryParam && categories.length > 0) {
      const desired = String(prefCategoryParam);
      const exact = categories.find((c) => c.filterName === desired);
      const icase = categories.find((c) => c.filterName.toLowerCase() === desired.toLowerCase());
      if (exact) setCategory(exact.filterName);
      else if (icase) setCategory(icase.filterName);
    }
  }, [loading, prefCategoryParam, categories]);

  useEffect(() => {
    const filterData = async () => {
      try {
        setItemsLoading(true);
        let filtered: IHelpScreen[] = [];

        if (search.trim() !== "") {
          filtered = await SearchHelpScreens(search);
          if (category !== "All") filtered = filtered.filter((item) => item.category === category);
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
      } finally {
        setItemsLoading(false);
      }
    };

    if (!loading) filterData();
  }, [search, category, clickCounts, helpData, loading]);

  const handleAccordionValueChange = async (value: string | string[] | undefined) => {
    if (!value) return;
    const id = Array.isArray(value) ? value[0] : value;
    if (!id || countedIds.has(id)) return;

    try {
      setClickCounts((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
      await IncrementHelpScreenClick(Number(id));
      setCountedIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    } catch (error) {
      console.error("Error incrementing click count:", error);
      setClickCounts((prev) => ({ ...prev, [id]: Math.max((prev[id] || 1) - 1, 0) }));
    }
  };

  const handlePressOpenButton = () => {
    Zendesk.openMessagingView();
  };

  const LocalHeaderContainer = () => (
    <HStack justifyContent="space-between" alignItems="center">
      <GoBack onPress={() => router.back()} />
      <Text flex={1} textAlign="center" fontFamily="$Inter_500Medium" fontSize={16} color="$text900" lineHeight={24}>
        {t("help.title", "Ajuda")}
      </Text>
      <Menu
        placement="bottom right"
        bgColor="$background100"
        rounded={12}
        py="$0"
        trigger={({ ...triggerProps }) => (
          <Pressable p="$2" borderRadius="full" alignItems="center" justifyContent="center" rounded={18} {...triggerProps}>
            <Icon as={MaterialIcons} name="support-agent" size="xl" color="$gray800" />
          </Pressable>
        )}
      >
        <Menu.Item
          onPress={handlePressOpenButton}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue={t("help.menu.openTicket")}
        >
          <Icon as={FilePlus2}/>
          <Text   ml="$3">
            {t("help.menu.openTicket")}
          </Text>
        </Menu.Item>

        <Menu.Item
          onPress={() => router.push("/(config)/(app)/help/tickets")}
          justifyContent="flex-start"
          alignItems="center"
          py="$3"
          pl="$4"
          textValue={t("help.menu.myTickets", "Meus chamados")}
        >
          <Icon as={FolderOpen} />
          <Text fontFamily="$Inter_300Light" ml="$3">
            {t("help.menu.myTickets", "Meus chamados")}
          </Text>
        </Menu.Item>
      </Menu>
    </HStack>
  );

  const shimmerProps = { animated: true, shimmer: true, duration: 1200 as const };

  const PillSkeletonRow = () => (
    <HStack gap="$2" flexWrap="wrap">
      {[80, 80, 80, 80].map((w, idx) => (
        <SkeletonBox key={`pill-skel-${idx}`} height={28} width={w} borderRadius={100} {...shimmerProps} />
      ))}
    </HStack>
  );

  const FAQSkeletonItem = () => (
    <VStack bgColor="$background0" rounded="$xl" borderWidth={1} borderColor="$gray200" overflow="hidden" gap="$4">
      <HStack px="$6" py="$7" alignItems="center" justifyContent="space-between" width="100%">
        <SkeletonBox height={16} width={"90%"} borderRadius={6} {...shimmerProps} />
        <SkeletonBox height={16} width={16} borderRadius={999} {...shimmerProps} />
      </HStack>
    </VStack>
  );

  const FAQSkeletonList = ({ count = 4 }: { count?: number }) => (
    <VStack gap="$3">{Array.from({ length: count }).map((_, i) => <FAQSkeletonItem key={`faq-skel-${i}`} />)}</VStack>
  );

  return (
    <BaseContainer>
      <LocalHeaderContainer />

      <VStack pt="$6" gap="$4" bg="$background0">
        <Input w="100%" variant="rounded" borderWidth={0} alignItems="center">
          <InputSlot>
            <InputIcon>
              <Icon as={Search} size="md" color="$gray500" />
            </InputIcon>
          </InputSlot>

          <InputField placeholder={t("help.searchPlaceholder", "Pesquisar")} value={search} onChangeText={setSearch} />

          {search.trim() !== "" && (
            <InputSlot pr="$3" pt="$1" onPress={() => setSearch("")}>
              <InputIcon>
                <Icon as={X} size="md" color="$gray500" />
              </InputIcon>
            </InputSlot>
          )}
        </Input>

        {loading ? (
          <PillSkeletonRow />
        ) : (
          <CategoryTabs categories={categories} selectedCategory={category} onSelectCategory={setCategory} type="lightBlue" />
        )}

        <ScrollView showsVerticalScrollIndicator={false}>
          {itemsLoading ? (
            <FAQSkeletonList count={6} />
          ) : (
            <Accordion bg="$background0" type="single" isCollapsible className="w-full" onValueChange={handleAccordionValueChange}>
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
                    <AccordionItem value={item.id.toString()} bg="$background0">
                      <AccordionHeader>
                        <AccordionTrigger>
                          {({ isExpanded }) => (
                            <HStack px="$4" py="$0" alignItems="center" justifyContent="space-between" width="100%">
                              <AccordionTitleText>{item.title}</AccordionTitleText>
                              {isExpanded ? (
                                <Icon as={ChevronUp} size="sm" color="$gray400" />
                              ) : (
                                <Icon as={ChevronDown} size="sm" color="$gray400" />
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
                              accessibilityLabel={t("help.imageAlt", "Imagem ilustrativa")}
                              style={{ width: "100%", height: 200, borderRadius: 8, marginTop: 8 }}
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

      <HelpNewTicket isOpen={showNewTicket} onClose={() => setShowNewTicket(false)} />
    </BaseContainer>
  );
}
