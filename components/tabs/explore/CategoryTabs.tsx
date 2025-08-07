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
                                            : "$primaryLight"
                                        : "$gray100"
                                }
                            px="$4"
                            py="$2"
                            rounded="$full"
                            alignItems="center"
                            justifyContent="center"
                            shadowColor="#000"
                            shadowOffset={{ width: 0, height: 1 }}
                            shadowOpacity={0.05}
                            shadowRadius={1.5}
                    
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
                                            : "$gray500"
                                    }
                                     size="xs"
                                    fontWeight="$medium"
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