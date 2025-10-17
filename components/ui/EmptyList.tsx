import React, { memo } from "react";
import type { ComponentType } from "react";
import { AlertCircle } from "lucide-react-native";
import { Colors } from "@/constants/Colors";
import {VStack, Box, Text, Icon, Pressable, type VStackProps, useToken} from "@/gluestackComponents";
import { Description, Title } from "../typography";

export type EmptyListProps = {
  title?: string;
  message?: string;
  suggestion?: string;
  onPress?: () => void;
  ctaLabel?: string;
  iconComponent?: ComponentType<any>;
  iconColor?: string;
  containerProps?: VStackProps;
};

const EmptyList: React.FC<EmptyListProps> = memo(
  ({
    title,
    message,
    suggestion,
    onPress,
    ctaLabel,
    iconComponent = AlertCircle,
    iconColor = Colors.gray400,
    containerProps,
  }) => {
    return (
      <Box flex={1} justifyContent="center" alignItems="center" py="$16">
        <VStack space="lg" alignItems="center" {...containerProps}>
          <Box
            bg="$background100"
            borderRadius="$full"
            p="$4"
            mb="$2"
            alignItems="center"
            justifyContent="center"
            elevation={0}
          >
            <Icon as={iconComponent} size={28} color={iconColor} />
          </Box>

          {title ? (
            <Title
              size="md"
              textAlign="center"
            >
              {title}
            </Title>
          ) : null}

          {message ? (
            <Description
                size="sm"
                textAlign="center"
                maxWidth={250}
            >
              {message}
            </Description>
          ) : null}

          {suggestion ? (
            <Description  size="sm" textAlign="center" px="$4">
              {suggestion}
            </Description>
          ) : null}

          {onPress && ctaLabel ? (
            <Pressable
              mt="$2"
              px="$4"
              py="$2"
              bg="$primaryLight"
              borderRadius="$full"
              onPress={onPress}
              accessibilityRole="button"
            >
              <Text color="$primaryDefault" fontWeight="$semibold">
                {ctaLabel}
              </Text>
            </Pressable>
          ) : null}
        </VStack>
      </Box>
    );
  }
);

EmptyList.displayName = "EmptyList";
export default EmptyList;