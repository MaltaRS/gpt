import { View } from "react-native";

import {Box, HStack, Pressable, Text, useToken} from "@/gluestackComponents";

import { Colors } from "@/constants/Colors";

type TabButtonProps = {
    title: string;
    isActive: boolean;
    onPress: () => void;
};

export const TabButton = ({ title, isActive, onPress }: TabButtonProps) => (
    <Pressable
        onPress={onPress}
        flex={1}
        py={6}
        backgroundColor={isActive ? "$background500" : "transparent"}
        borderRadius="$full"
        elevation={isActive ? 2 : 0}
    >
        <HStack alignItems="center" justifyContent="center">
           
            <Text
                textAlign="center"
                size="md"
                fontFamily={isActive ? "Inter_600SemiBold" : "Inter_500Medium"}
                lineHeight="$lg"
                color={isActive ? "$primaryDefault" : "$textSecondary"}
            >
                {title}
            </Text>
        </HStack>
    </Pressable>
);