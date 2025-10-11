import React from "react";
import { StyleSheet } from "react-native";
import {
  Box,
  Icon,
} from "@/gluestackComponents";

type IconComponent = React.ComponentType<{ size?: string; color?: string }>;

interface IconBoxProps {
  icon?: IconComponent;
  color?: string; 
}

export const IconBox: React.FC<IconBoxProps> = ({
  icon: LucideIcon,
  color,
}) => {
  return (
          <Box style={styles.iconContainer} bg="$background100">
            <Icon as={LucideIcon} color={color} />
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
