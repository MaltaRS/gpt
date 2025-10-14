import React from "react";
import { GestureResponderEvent } from "react-native";
import Octicons from "@expo/vector-icons/Octicons";
import {ActionsheetDragIndicator, ActionsheetDragIndicatorWrapper, HStack, Pressable, Box, useToken} from "@/gluestackComponents";
import { Title } from "@/components/typography";

type HeaderModalProps = {
  
  title: React.ReactNode;

  leftIcon?: keyof typeof Octicons.glyphMap;
  onLeftPress?: (e: GestureResponderEvent) => void;

  rightIcon?: keyof typeof Octicons.glyphMap;
  onRightPress?: (e: GestureResponderEvent) => void;

  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;

  showDragIndicator?: boolean;
  px?: number;
  mt?: any;

  iconBg?: string;
  iconColor?: string;
  leftIconSize?: number;
  rightIconSize?: number;

  /** alinhamento do título (default: center) */
  titleAlign?: "left" | "center";

  /** tamanho do título (default: md) */
  titleSize?: "xs" | "sm" | "md" | "lg" | "xl";

  /** mantém espaçador quando não há ícone/slot (default: true) */
  reserveLeftSpace?: boolean;
  reserveRightSpace?: boolean;
};

export function HeaderModal({
  title,
  leftIcon,
  onLeftPress,
  rightIcon,
  onRightPress,
  leftSlot,
  rightSlot,
  showDragIndicator = true,
  px = 12,
  mt = "$3",
  iconBg = "$background100",
  leftIconSize = 20,
  rightIconSize = 22,
  titleAlign = "center",
  titleSize = "md",
  reserveLeftSpace = true,
  reserveRightSpace = true,
}: HeaderModalProps) {
  const BTN = 36;
    const iconColor = useToken("colors", "iconColor");
  
  

  const Left = () => {
    if (leftSlot) return <>{leftSlot}</>;
    if (leftIcon) {
      return (
        <Pressable
          onPress={onLeftPress}
          hitSlop={12}
          py={0}
          px={0}
          borderRadius={99}
          overflow="hidden"
          bg={iconBg}
          alignItems="center"
          justifyContent="center"
          w={BTN}
          h={BTN}
        >
          <Octicons name={leftIcon} size={leftIconSize} color={iconColor} />
        </Pressable>
      );
    }
    return <Box w={reserveLeftSpace ? BTN : 0} />;
  };

  const Right = () => {
    if (rightSlot) return <>{rightSlot}</>;
    if (rightIcon) {
      return (
        <Pressable
          onPress={onRightPress}
          hitSlop={12}
          py={0}
          px={0}
          borderRadius={99}
          overflow="hidden"
          bg={iconBg}
          alignItems="center"
          justifyContent="center"
          w={BTN}
          h={BTN}
        >
          <Octicons name={rightIcon} size={rightIconSize} color={iconColor} />
        </Pressable>
      );
    }
    return <Box w={reserveRightSpace ? BTN : 0} />;
  };

  return (
    <>
      {showDragIndicator && (
        <ActionsheetDragIndicatorWrapper >
          <ActionsheetDragIndicator bgColor="$text400" />
        </ActionsheetDragIndicatorWrapper>
      )}

      <HStack
        w="100%"
        justifyContent="space-between"
        alignItems="center"
        px={px}
        mt={mt}
      >
        <Left />

        <Box flex={1} alignItems={titleAlign === "left" ? "flex-start" : "center"}  >
          <Title size={titleSize}>{title}</Title>
        </Box>

        <Right />
      </HStack>
    </>
  );
}
