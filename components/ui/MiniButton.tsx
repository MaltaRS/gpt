import React from "react";
import { TouchableOpacity, StyleSheet } from "react-native";
import { VStack, Box } from "@/gluestackComponents";
import { Tag } from "@/components/typography";
import { Colors } from "@/constants/Colors";

export type MiniButtonProps = {
  title: string;
  icon: React.ReactNode;
  onPress: () => void;
  backgroundColor?: string;
  iconSize?: number;
  gap?: string;
  containerStyle?: any;
};

/**
 
MiniButton REUTILIZAVEL
Botão reutilizavel com ícone circular + título abaixo.
Exemplo de uso: Saque, Cartões, Doações, Pix, etc.*/
export const MiniButton: React.FC<MiniButtonProps> = ({
  title,
  icon,
  onPress,
  backgroundColor = "$gray100",
  iconSize = 44,
  gap = "$1",
  containerStyle,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.container, containerStyle]}
      activeOpacity={0.7}
    >
      <VStack alignItems="center" gap={gap}>
        <Box
          width={iconSize}
          height={iconSize}
          borderRadius={iconSize / 2}
          alignItems="center"
          justifyContent="center"
          backgroundColor={backgroundColor}
        >
          {/* coloca cor se não estiver definida no SVG */}
          {icon &&
            React.cloneElement(icon as React.ReactElement, {
              color: icon.props?.color ?? Colors.gray700,
            })}
        </Box>
        <Tag>{title}</Tag>
      </VStack>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
});
