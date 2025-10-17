import React from "react";
import { Box, HStack, Text } from "@/gluestackComponents";
import { TabText, Tag } from "@/components/typography";

interface CategoryTagProps {
    name: string;
}

export const CategoryTag: React.FC<CategoryTagProps> = ({ name }) => {
    return (
        <Box mb="$2" mr="$2">
            <HStack alignItems="center">
                <Box
                    p="$1"
                    px="$3"
                    borderRadius="$full"
                    borderWidth={1}
                    borderColor="$border200"
                >
                    <Tag size="xs"
                    >
                        {name}
                    </Tag>
                </Box>
            </HStack>
        </Box>
    );
};