import {
    HStack,
    Text,
    Pressable,
    ScrollView,
    Box,
} from "@/gluestackComponents";

import { TabText } from "@/components/typography";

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
                                        : "$background100"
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
                                <TabText
                                    color={
                                        isSelectedCategory
                                            ? type === "darkBlue"
                                                ? "$bluePrimary"
                                                : "$primaryDefault"
                                            : ""
                                    }
                                
                                >
                                    {category.name}
                                </TabText>
                            </Pressable>
                        );
                    })}
                </HStack>
            </ScrollView>
        </Box>
    );
};