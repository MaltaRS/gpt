import React from "react";
import { GestureResponderEvent } from "react-native";
import Octicons from "@expo/vector-icons/Octicons";
import {
  ActionsheetDragIndicator,
  ActionsheetDragIndicatorWrapper,
  HStack,
  Pressable,
  Box,
} from "@/gluestackComponents";
import { Title } from "@/components/typography";

type HeaderModalProps = {
  title: React.ReactNode;
  showBack?: boolean;
  onBack?: (e: GestureResponderEvent) => void;
  showClose?: boolean;
  onClose?: (e: GestureResponderEvent) => void;
  showDragIndicator?: boolean;
  px?: number;
  mt?: any;
};

export function HeaderModal({
  title,
  showBack = false,
  onBack,
  showClose = true,
  onClose,
  showDragIndicator = true,
  px = 12,
  mt = "$1",
}: HeaderModalProps) {
  return (
    <>
      {showDragIndicator && (
        <ActionsheetDragIndicatorWrapper>
          <ActionsheetDragIndicator />
        </ActionsheetDragIndicatorWrapper>
      )}

      <HStack
        w="100%"
        justifyContent="space-between"
        alignItems="center"
        px={px}
        mt={mt}
      >
        {showBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={12}
            py={0}
            px={0}
            borderRadius={99}
            overflow="hidden"
            bg="$gray100"
            alignItems="center"
            justifyContent="center"
            w={36}
            h={36}
          >
            <Octicons name="arrow-left" size={20} color="#222" />
          </Pressable>
        ) : (
          <Box w={36} />
        )}

        <Title size="md">{title}</Title>

        {showClose ? (
          <Pressable
            onPress={onClose}
            hitSlop={12}
            py={0}
            px={0}
            borderRadius={99}
            overflow="hidden"
            bg="$gray100"
            alignItems="center"
            justifyContent="center"
            w={36}
            h={36}
          >
            <Octicons name="x" size={22} color="#222" />
          </Pressable>
        ) : (
          <Box w={36} />
        )}
      </HStack>
    </>
  );
}