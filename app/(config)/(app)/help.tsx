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
    HStack,
    Pressable,
} from "@/gluestackComponents";
import { Search, X, ChevronDown, ChevronUp } from "lucide-react-native";
import BrasilLogo from "@/assets/icons/brasil.svg";
import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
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
    const [categories, setCategories] = useState<
        { label: string; value: string }[]
    >([]);
    const [filteredItems, setFilteredItems] = useState<IHelpScreen[]>([]);
    const [loading, setLoading] = useState(true);

    const [clickCounts, setClickCounts] = useState<{ [key: string]: number }>(
        {},
    );

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [helpScreens, categoriesData] = await Promise.all([
                    GetAllHelpScreens(),
                    GetHelpCategories(),
                ]);

                setHelpData(helpScreens);

                // Initialize click counts
                const initialClickCounts: { [key: string]: number } = {};
                helpScreens.forEach((item) => {
                    initialClickCounts[item.id.toString()] = item.click;
                });
                setClickCounts(initialClickCounts);

                // Set categories
                const categoryOptions = [
                    { label: "help.all", value: "All" },
                    ...categoriesData.map((cat) => ({
                        label: cat,
                        value: cat,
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

    // Filter and search logic
    useEffect(() => {
        const filterData = async () => {
            try {
                let filtered: IHelpScreen[] = [];

                if (search.trim() !== "") {
                    // Use search API
                    filtered = await SearchHelpScreens(search);

                    // Apply category filter to search results
                    if (category !== "All") {
                        filtered = filtered.filter(
                            (item) => item.category === category,
                        );
                    }
                } else if (category !== "All") {
                    // Use category API
                    filtered = await GetHelpScreensByCategory(category);
                } else {
                    // Use all data
                    filtered = helpData;
                }

                // Sort by click count (including local increments)
                const sorted = filtered.sort((a, b) => {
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
            }
        };

        if (!loading) {
            filterData();
        }
    }, [search, category, clickCounts, helpData, loading]);

    const handleAccordionClick = async (id: string) => {
        try {
            // Increment click count locally for immediate UI feedback
            setClickCounts((prev) => ({
                ...prev,
                [id]: (prev[id] || 0) + 1,
            }));

            // Call API to increment click count
            await IncrementHelpScreenClick(Number(id));

            console.log(
                `ID ${id} clicado ${clickCounts[id] ? clickCounts[id] + 1 : 1} vezes`,
            );
        } catch (error) {
            console.error("Error incrementing click count:", error);
            // Revert local change if API call fails
            setClickCounts((prev) => ({
                ...prev,
                [id]: Math.max((prev[id] || 1) - 1, 0),
            }));
        }
    };

    return (
        <BaseContainer>
            <HeaderContainer title={"help.title"} />

            <VStack pt="$4" gap="$4">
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
                        placeholder={"help.search"}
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

                <HStack flexWrap="wrap" gap="$2">
                    {categories.map((item) => (
                        <Pressable
                            key={item.value}
                            onPress={() => setCategory(item.value)}
                            bg={category === item.value ? "#00A8FF" : "#E5E7EB"}
                            px="$3"
                            py="$1"
                            borderRadius="$full"
                        >
                            <Text
                                color={
                                    category === item.value ? "#fff" : "#111"
                                }
                            >
                                {item.label}
                            </Text>
                        </Pressable>
                    ))}
                </HStack>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {loading ? (
                        <Text textAlign="center" mt="$4">
                            Carregando...
                        </Text>
                    ) : (
                        <Accordion
                            type="single"
                            isCollapsible
                            className="w-full"
                        >
                            {filteredItems.map((item, index) => {
                                const isLast =
                                    index === filteredItems.length - 1;
                                return (
                                    <AccordionItem
                                        key={item.id.toString()}
                                        value={item.id.toString()}
                                        style={{ backgroundColor: "#fff" }}
                                    >
                                        <AccordionHeader>
                                            <AccordionTrigger
                                                onPress={() =>
                                                    handleAccordionClick(
                                                        item.id.toString(),
                                                    )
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
                                                            fontFamily="$heading"
                                                        >
                                                            {item.title}
                                                        </AccordionTitleText>
                                                        {isExpanded ? (
                                                            <ChevronUp
                                                                size={18}
                                                                color="#6B7280"
                                                            />
                                                        ) : (
                                                            <ChevronDown
                                                                size={18}
                                                                color="#6B7280"
                                                            />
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

                                        {!isLast && (
                                            <Divider bgColor="$gray200" />
                                        )}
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
