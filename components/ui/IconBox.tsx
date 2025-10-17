import React from "react";
import { StyleSheet } from "react-native";
import {
  Box,
  Icon,
} from "@/gluestackComponents";

type IconComponent = React.ComponentType<any>;

interface IconBoxProps {
  icon?: IconComponent;        // opcional: pode passar o componente do ícone
  color?: string;              // token de cor, ex: "$text800"
  bg?: string;                 // token de cor de fundo, ex: "$background100"
  size?: "xs" | "sm" | "md" | "lg" | "xl"; // tamanho do ícone (gluestack)
  children?: React.ReactNode;  // opcional: pode passar <Icon .../> como filho
}

export const IconBox: React.FC<IconBoxProps> = ({
  icon: AsIcon,
  color = "$iconColor",
  bg = "$background100",
  size = "md",
  children,
}) => {
  return (
    <Box style={styles.iconContainer} bg={bg}>
      {AsIcon ? (
        <Icon as={AsIcon} size={size} color={color} />
      ) : (
        children
      )}
    </Box>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default IconBox;
