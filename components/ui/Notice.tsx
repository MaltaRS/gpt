import React from "react";
import { Box, HStack, VStack, Text } from "@/gluestackComponents";
import { Ionicons } from "@expo/vector-icons";  
import { Colors } from "@/constants/Colors";
import type { ComponentProps } from "react";

type NoticeProps = ComponentProps<typeof Box> & {
    title: string;
    description: string;
    iconName: string;
    iconColor?: string;
};

export const Notice: React.FC<NoticeProps> = ({
    boxProps,
    title,
    description,
    Icon = Ionicons,
    iconName,
    iconColor = Colors.blue600,
    borderLeftColor = Colors.blue400,
    backgroundColor = Colors.blue50,
}) => (
    <Box
    {...boxProps}
        mt="$2"
        backgroundColor={backgroundColor}
        borderRadius="$lg"
        p="$4"
        borderLeftWidth={4}
        borderLeftColor={borderLeftColor}
    >
        <HStack alignItems="flex-start" space="sm">
            <Icon name={iconName} size={20} color={iconColor} />
            <VStack flex={1} space="xs">
                <Text
                    fontFamily="$Inter_600SemiBold"
                    fontSize="$sm"
                    color={iconColor}
                >
                    {title}
                </Text>
                <Text
                    fontFamily="$Inter_400Regular"
                    fontSize="$xs"
                    color={iconColor}
                    lineHeight="$sm"
                >
                    {description}
                </Text>
            </VStack>
        </HStack>
    </Box>
);

