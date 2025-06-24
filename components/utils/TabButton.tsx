import { View } from "react-native";

import { Box, HStack, Pressable, Text } from "@/gluestackComponents";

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
        backgroundColor={isActive ? "$white" : "transparent"}
        borderRadius="$full"
        elevation={isActive ? 2 : 0}
    >
        <HStack space="sm" alignItems="center" justifyContent="center">
            {isActive && (
                <Box bg="$white" width={4} height={4} borderRadius={2} />
            )}
            <Text
                textAlign="center"
                size="md"
                fontFamily="$Inter_600SemiBold"
                lineHeight="$lg"
                color={isActive ? Colors.primaryDefault : Colors.gray500}
            >
                {title}
            </Text>
        </HStack>
    </Pressable>
);
