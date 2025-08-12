import React from "react";
import { Box, HStack, VStack, Text } from "@/gluestackComponents";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import type { ComponentProps } from "react";
import { Paragraph } from "../typography";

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
    iconColor = Colors.orange500,
    borderLeftColor = Colors.orange500,
    backgroundColor = Colors.orange100,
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
                <Paragraph size="sm"
                    color={iconColor}>
                    {title}
                </Paragraph>
                <Paragraph 
                    size="sm"
                    color={iconColor}  >
                    {description}
                </Paragraph>
            </VStack>
        </HStack>
    </Box>
);