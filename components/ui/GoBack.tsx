import React from "react";
import { Pressable } from "@gluestack-ui/themed";        // ⬅️ direto da lib
import { useToken } from "@gluestack-style/react";        // ⬅️ direto da lib
import { ArrowLeft, X } from "lucide-react-native";

type GoBackProps = {
  onPress: () => void;
  transparent?: boolean;
  iconSize?: number;
  icon?: "arrow" | "close";
  style?: any;
};

export const GoBack = ({
  onPress,
  transparent = false,
  style,
  iconSize = 18,
  icon = "arrow",
}: GoBackProps) => {
  const LucideIcon = icon === "arrow" ? ArrowLeft : X;

  const iconColor = useToken("colors", "iconColor") as string;

  return (
    <Pressable
      p="$2"
      zIndex={1000}
      alignItems="center"
      justifyContent="center"
      rounded="$full"
      onPress={onPress}
      bgColor={transparent ? "$background0" : "$background100"}
      style={style}
    >
      <LucideIcon size={iconSize} color={iconColor} />
    </Pressable>
  );
};
