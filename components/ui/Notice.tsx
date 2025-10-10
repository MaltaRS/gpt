import React from "react";
import {Box, HStack, VStack, Text, useToken} from "@/gluestackComponents";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import type { ComponentProps } from "react";
import { Paragraph } from "../typography";

type NoticeProps = ComponentProps<typeof Box> & {
  title: string;
  description: string;
  iconName: React.ComponentProps<typeof Ionicons>["name"];
  iconColor?: string;
  textColor?: string;            // <- nova prop para cor do texto
  borderLeftColor?: string;
  backgroundColor?: string;
  Icon?: typeof Ionicons;
};

export const Notice: React.FC<NoticeProps> = ({
  title,
  description,
  Icon = Ionicons,
  iconName,
  iconColor = Colors.primaryDefault,
  textColor = Colors.gray600,                             
  borderLeftColor,
  backgroundColor = Colors.primaryLight,
  ...boxProps                                  
}) => {
  const resolvedTextColor = textColor ?? iconColor;
  const resolvedBorderColor = borderLeftColor ?? iconColor;

  return (
    <Box
      backgroundColor={backgroundColor}
      borderRadius="$lg"
      p="$4"
      borderLeftWidth={4}
      borderLeftColor={resolvedBorderColor}
      {...boxProps}
    >
      <HStack alignItems="flex-start" space="sm">
        <Icon name={iconName} size={20} color={iconColor} />
        <VStack flex={1} space="xs">
          <Text fontFamily="$Inter300_Light" size="sm" color={resolvedTextColor} > {title}</Text>
           <Text fontFamily="$Inter300_Light" size="xs"  color={resolvedTextColor} >{description}</Text>

        </VStack>
      </HStack>
    </Box>
  );
};