import { useState, useEffect } from "react";
import { ScrollView, Image } from "react-native";
import {
    VStack,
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
    Text,
} from "@/gluestackComponents";
import { Search, X, ChevronDown, ChevronUp } from "lucide-react-native";
import BrasilLogo from "@/assets/icons/brasil.svg";
import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import { Colors } from "@/constants/Colors";
import { CategoryTabs, Category } from "@/components/tabs/explore/CategoryTabs";

import {
    GetAllHelpScreens,
    GetHelpCategories,
    SearchHelpScreens,
    GetHelpScreensByCategory,
    IncrementHelpScreenClick,
    IHelpScreen,
} from "@/connection/help/HelpConnection";

export default function HelpScreen() {
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [helpData, setHelpData] = useState<IHelpScreen[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [filteredItems, setFilteredItems] = useState<IHelpScreen[]>([]);
    const [loading, setLoading] = useState(true);
    const [clickCounts, setClickCounts] = useState<{ [key: string]: number }>({});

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

                const sorted = filtered.sort((a, b) => {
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

    const handleAccordionClick = async (id: string) => {
        try {
            setClickCounts((prev) => ({
                ...prev,
                [id]: (prev[id] || 0) + 1,
            }));

            await IncrementHelpScreenClick(Number(id));
        } catch (error) {
            console.error("Error incrementing click count:", error);
            setClickCounts((prev) => ({
                ...prev,
                [id]: Math.max((prev[id] || 1) - 1, 0),
            }));
        }
    };

    return (
        <BaseContainer>
            <HeaderContainer title="Ajuda" />

            <VStack pt="$4" gap="$4">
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

                <ScrollView showsVerticalScrollIndicator={false}>
                    {loading ? (
                        <Text textAlign="center" mt="$4" fontFamily="$Inter_400Regular">
                            Carregando...
                        </Text>
                    ) : (
                        <Accordion type="single" isCollapsible className="w-full">
                            {filteredItems.map((item, index) => {
                                const isLast = index === filteredItems.length - 1;
                                return (
                                    <AccordionItem
                                        key={item.id.toString()}
                                        value={item.id.toString()}
                                        style={{ backgroundColor: "#fff" }}
                                    >
                                        <AccordionHeader>
                                            <AccordionTrigger
                                                onPress={() =>
                                                    handleAccordionClick(item.id.toString())
                                                }
                                            >
                                                {({ isExpanded }) => (
                                                    <HStack
                                                        justifyContent="space-between"
                                                        alignItems="center"
                                                        width="100%"
                                                    >
                                                        <AccordionTitleText
                                                            fontSize={16}
                                                            fontFamily="$Inter_400Regular"
                                                        >
                                                            {item.title}
                                                        </AccordionTitleText>
                                                        {isExpanded ? (
                                                            <ChevronUp size={18} color="#6B7280" />
                                                        ) : (
                                                            <ChevronDown size={18} color="#6B7280" />
                                                        )}
                                                    </HStack>
                                                )}
                                            </AccordionTrigger>
                                        </AccordionHeader>

                                        <AccordionContent>
                                            <VStack space="md" mt="$2">
                                                <AccordionContentText
                                                    fontSize={15}
                                                    color="$gray800"
                                                >
                                                    {item.body}
                                                </AccordionContentText>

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

                                        {!isLast && <Divider bgColor="$gray200" />}
                                    </AccordionItem>
                                );
                            })}
                        </Accordion>
                    )}
                </ScrollView>
            </VStack>
        </BaseContainer>
    );
}
