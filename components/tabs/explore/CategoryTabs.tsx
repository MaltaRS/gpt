import {
    HStack,
    Text,
    Pressable,
    ScrollView,
    Box,
} from "@/gluestackComponents";

export type Category = {
    name: string;
    filterName: string;
};

type CategoryTabsProps = {
    categories: Category[];
    selectedCategory: string;
    onSelectCategory: (filterName: string) => void;
    type: "darkBlue" | "lightBlue";
};

export const CategoryTabs = ({
    categories,
    selectedCategory,
    onSelectCategory,
    type,
}: CategoryTabsProps) => {
    return (
        <Box>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <HStack gap="$3">
                    {categories.map((category) => {
                        const isSelectedCategory =
                            category.filterName === selectedCategory;

                        return (
                            <Pressable
                                key={category.filterName} // Alterado de `key={i}` para `key={category.filterName}`
                                bgColor={
                                    isSelectedCategory
                                        ? type === "darkBlue"
                                            ? "$primaryDefault"
                                            : "#00A8FF25"
                                        : "$gray100"
                                }
                                rounded="$full"
                                px="$5"
                                py="$2"
                                onPress={() =>
                                    onSelectCategory(category.filterName)
                                }
                            >
                                <Text
                                    color={
                                        isSelectedCategory
                                            ? type === "darkBlue"
                                                ? "$white"
                                                : "$primaryDefault"
                                            : "$gray400"
                                    }
                                    size="sm"
                                    fontFamily="$Inter_500Medium"
                                >
                                    {category.name}
                                </Text>
                            </Pressable>
                        );
                    })}
                </HStack>
            </ScrollView>
        </Box>
    );
};


