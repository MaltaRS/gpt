import React from "react";
import { StyleSheet } from "react-native";
import { Pressable, HStack, Box as GlueBox } from "@/gluestackComponents";
import { Paragraph, Text } from "@/components/typography";
import { ChevronRight } from "lucide-react-native";
import { Colors } from "@/constants/Colors";

type IconComponent = React.ComponentType<{ size?: number; color?: string }>;

interface ConfigItemProps {
  title: string;
  icon?: IconComponent;                // agora tipado para receber componentes (ex.: Bell)
  color?: string;                      // cor do texto/ícone
  onPress?: () => void;
  rightAccessory?: React.ReactNode;    // opcional (substitui a setinha, se quiser)
}

export const ConfigItem: React.FC<ConfigItemProps> = ({
  title,
  icon: Icon,
  color = Colors.gray800,
  onPress,
  rightAccessory,
}) => {
  return (
    <Pressable onPress={onPress} style={styles.configItem}>
      <HStack alignItems="center" space="md">
        {Icon ? (
          <GlueBox style={styles.iconContainer}>
            <Icon size={18} color={color} />
          </GlueBox>
        ) : null}

        <Paragraph color={color} 
          flex={1} >
          {title}
        </Paragraph>

        {rightAccessory ?? <ChevronRight size={18} color={Colors.gray300} />}
      </HStack>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  configItem: {
    paddingVertical: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.gray100,
  },
});

export default ConfigItem;