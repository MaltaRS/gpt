import React from "react";
import { Pressable, useToken } from "@/gluestackComponents";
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
  // evita colisão de nomes com Icon do Gluestack
  const LucideIcon = icon === "arrow" ? ArrowLeft : X;

  // resolve o hexa do token conforme o tema atual
    const iconColor = useToken("colors", "text800");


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
