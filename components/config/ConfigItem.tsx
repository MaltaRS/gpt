import React from "react";
import { StyleSheet } from "react-native";
import {
  Pressable,
  HStack,
  Box as GlueBox,
  Icon as GSIcon, 
} from "@/gluestackComponents";
import { Paragraph } from "@/components/typography";
import { ChevronRight } from "lucide-react-native";

type IconComponent = React.ComponentType<{ size?: number; color?: string }>;

interface ConfigItemProps {
  title: string;
  icon?: IconComponent;              
  color?: string;                    
  onPress?: () => void;
  rightAccessory?: React.ReactNode;
}

export const ConfigItem: React.FC<ConfigItemProps> = ({
  title,
  icon: LucideIcon,
  color,
  onPress,
  rightAccessory,
}) => {
  return (
    <Pressable onPress={onPress} style={styles.configItem}>
      <HStack alignItems="center" space="md">
        {LucideIcon ? (
          <GlueBox style={styles.iconContainer} bg="$background100">
            {/* Sempre usar GSIcon: entende token ($...) OU hex */}
            <GSIcon as={LucideIcon} size="lg" color={color ?? "$text800"} />
          </GlueBox>
        ) : null}

        <Paragraph flex={1}>{title}</Paragraph>

        {rightAccessory ?? <GSIcon as={ChevronRight} size="sm" color="$text400" />}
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
  },
});

export default ConfigItem;
