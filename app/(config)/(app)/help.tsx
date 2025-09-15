import { useState, useEffect } from "react";
import { ScrollView, Image } from "react-native";

import { SkeletonBox } from "@/components/ui/SkeletonBox";

import { useRouter, useLocalSearchParams } from "expo-router";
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
import * as Zendesk from "react-native-zendesk-messaging";

// Modal de novo chamado
import { HelpNewTicket } from "@/components/tabs/config/help/HelpNewTicket";

export default function HelpScreen() {
    const router = useRouter();
    const { category: prefCategoryParam } = useLocalSearchParams<{
        category?: string;
    }>();

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [helpData, setHelpData] = useState<IHelpScreen[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [filteredItems, setFilteredItems] = useState<IHelpScreen[]>([]);
    const [loading, setLoading] = useState(true); // categorias + carga inicial
    const [itemsLoading, setItemsLoading] = useState(true); // apenas lista (filtro/busca)
    const [clickCounts, setClickCounts] = useState<{ [key: string]: number }>(
        {},
    );
    const [countedIds, setCountedIds] = useState<Set<string>>(new Set());
    const [showNewTicket, setShowNewTicket] = useState(false);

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

    // Seleciona a categoria vinda da URL, após carregar as categorias
    useEffect(() => {
        if (!loading && prefCategoryParam && categories.length > 0) {
            const desired = String(prefCategoryParam);
            const exact = categories.find((c) => c.filterName === desired);
            const icase = categories.find(
                (c) => c.filterName.toLowerCase() === desired.toLowerCase(),
            );
            if (exact) setCategory(exact.filterName);
            else if (icase) setCategory(icase.filterName);
            // se não encontrar, mantém "All"
        }
    }, [loading, prefCategoryParam, categories]);

    // Filtro/Busca com skeleton independente
    useEffect(() => {
        const filterData = async () => {
            try {
                setItemsLoading(true);

                let filtered: IHelpScreen[] = [];

                if (search.trim() !== "") {
                    filtered = await SearchHelpScreens(search);
                    if (category !== "All") {
                        filtered = filtered.filter(
                            (item) => item.category === category,
                        );
                    }
                } else if (category !== "All") {
                    filtered = await GetHelpScreensByCategory(category);
                } else {
                    filtered = helpData;
                }

                const sorted = [...filtered].sort((a, b) => {
                    const clicksA =
                        clickCounts[a.id.toString()] ?? a.click ?? 0;
                    const clicksB =
                        clickCounts[b.id.toString()] ?? b.click ?? 0;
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

        if (!loading) {
            filterData();
        }
    }, [search, category, clickCounts, helpData, loading]);

    const handleAccordionValueChange = async (
        value: string | string[] | undefined,
    ) => {
        if (!value) return;
        const id = Array.isArray(value) ? value[0] : value;
        if (!id) return;
        if (countedIds.has(id)) return;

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
                        <MaterialIcons
                            name="support-agent"
                            size={24}
                            color={Colors.gray800}
                        />
                    </Pressable>
                )}
            >
                <Menu.Item
                    onPress={handlePressOpenButton}
                    justifyContent="flex-start"
                    alignItems="center"
                    py="$3"
                    pl="$4"
                    textValue="Abrir chamado"
                >
                    <FilePlus2 size={16} color={Colors.gray800} />
                    <Text
                        ml="$3"
                        fontSize={14}
                        color="$black"
                        fontWeight="$medium"
                    >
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
                    <Text
                        ml="$3"
                        fontSize={14}
                        color="$black"
                        fontWeight="$medium"
                    >
                        Meus chamados
                    </Text>
                </Menu.Item>
            </Menu>
        </HStack>
    );

    /**
     * ---------------------------
     * SKELETONS (com shimmer)
     * ---------------------------
     */

    const shimmerProps = {
        animated: true,
        shimmer: true,
        duration: 1200 as const,
    };

    const PillSkeletonRow = () => (
        <HStack gap="$2" flexWrap="wrap">
            {[80, 80, 80, 80].map((w, idx) => (
                <SkeletonBox
                    key={`pill-skel-${idx}`}
                    height={28}
                    width={w}
                    borderRadius={100}
                    {...shimmerProps}
                />
            ))}
        </HStack>
    );

    const FAQSkeletonItem = () => (
        <VStack
            bgColor="$white"
            rounded="$xl"
            borderWidth={1}
            borderColor="$gray200"
            overflow="hidden"
            gap="$4"
        >
            <HStack
                px="$6"
                py="$7"
                alignItems="center"
                justifyContent="space-between"
                width="100%"
            >
                <SkeletonBox
                    height={16}
                    width={"90%"}
                    borderRadius={6}
                    {...shimmerProps}
                />
                <SkeletonBox
                    height={16}
                    width={16}
                    borderRadius={999}
                    {...shimmerProps}
                />
            </HStack>
        </VStack>
    );

    const FAQSkeletonList = ({ count = 4 }: { count?: number }) => (
        <VStack gap="$3">
            {Array.from({ length: count }).map((_, i) => (
                <FAQSkeletonItem key={`faq-skel-${i}`} />
            ))}
        </VStack>
    );

    const handlePressOpenButton = () => {
        console.log("Opening Zendesk Messaging View");
        Zendesk.openMessagingView();
    };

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

                {loading ? (
                    <PillSkeletonRow />
                ) : (
                    <CategoryTabs
                        categories={categories}
                        selectedCategory={category}
                        onSelectCategory={setCategory}
                        type="lightBlue"
                    />
                )}

                <ScrollView showsVerticalScrollIndicator={false}>
                    {itemsLoading ? (
                        <FAQSkeletonList count={6} />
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
                                                            py="$0"
                                                            alignItems="center"
                                                            justifyContent="space-between"
                                                            width="100%"
                                                        >
                                                            <AccordionTitleText>
                                                                {item.title}
                                                            </AccordionTitleText>
                                                            {isExpanded ? (
                                                                <ChevronUp
                                                                    size={18}
                                                                    color={
                                                                        Colors.gray400
                                                                    }
                                                                />
                                                            ) : (
                                                                <ChevronDown
                                                                    size={18}
                                                                    color={
                                                                        Colors.gray400
                                                                    }
                                                                />
                                                            )}
                                                        </HStack>
                                                    )}
                                                </AccordionTrigger>
                                            </AccordionHeader>

                                            <AccordionContent>
                                                <VStack
                                                    space="md"
                                                    px="$4"
                                                    py="$3"
                                                >
                                                    <AccordionContentText>
                                                        {item.body}
                                                    </AccordionContentText>

                                                    {item.image && (
                                                        <Image
                                                            source={{
                                                                uri: item.image,
                                                            }}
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

            <HelpNewTicket
                isOpen={showNewTicket}
                onClose={() => setShowNewTicket(false)}
            />
        </BaseContainer>
    );
}
