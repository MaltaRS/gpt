import React from "react";
import { Box, HStack, Text } from "@/gluestackComponents";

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
                    borderColor="$gray300"
                >
                    <Text
                        color="$gray600"
                        fontSize="$sm"
                        textAlign="center"
                    >
                        {name}
                    </Text>
                </Box>
            </HStack>
        </Box>
    );
};