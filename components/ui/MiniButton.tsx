import React from "react";
import { TouchableOpacity, StyleSheet } from "react-native";
import { VStack, Box, useToken } from "@/gluestackComponents";
import { Tag } from "@/components/typography";

export type MiniButtonProps = {
  title: string;
  icon: React.ReactNode;                // geralmente um SVG/Lucide
  onPress: () => void;
  backgroundColor?: string;             // pode ser token "$background100" ou HEX
  iconColor?: string;                   // passe HEX se quiser forçar; senão usamos o tema
  iconSize?: number;
  gap?: string;                         // tokens de espaço: "$1", "$2", ...
  containerStyle?: any;
};

/**
 * MiniButton reutilizável com ícone circular + título abaixo.
 * Dark-mode ready: fundo via token, cor do ícone via HEX do tema.
 */
export const MiniButton: React.FC<MiniButtonProps> = ({
  title,
  icon,
  onPress,
  backgroundColor = "$background100",
  iconColor,            // se vier, deve ser HEX (ex.: de useToken no pai)
  iconSize = 44,
  gap = "$1",
  containerStyle,
}) => {
  // HEX padrão para ícones (troca com o tema)
  const defaultIconHex = useToken("colors", "text700");

  // cor final do ícone (HEX): prioriza prop, senão usa tema
  const resolvedIconHex = iconColor ?? defaultIconHex;

  // Ícone clonado pra injetar a cor correta (SVG/Lucide espera HEX)
  const coloredIcon =
    icon && React.isValidElement(icon)
      ? React.cloneElement(icon as React.ReactElement, {
          color: (icon as any).props?.color ?? resolvedIconHex,
          width: (icon as any).props?.width ?? Math.round(iconSize * 0.55),
          height: (icon as any).props?.height ?? Math.round(iconSize * 0.55),
        })
      : null;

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
          // Gluestack aceita tokens aqui; se vier HEX também funciona
          bg={backgroundColor as any}
        >
          {coloredIcon}
        </Box>
        <Tag
            fontSize={11}
            fontFamily={"$Inter_300Light"}
            color={"$text700"}
          >
        {title}</Tag>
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
