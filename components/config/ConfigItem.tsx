import React from "react";
import { StyleSheet } from "react-native";
import {
  Pressable,
  HStack,
  Box as GlueBox,
  Icon as GSIcon, 
} from "@/gluestackComponents";
import { Paragraph, Title, Text, ConfigTitle } from "@/components/typography";
import { ChevronRight } from "lucide-react-native";

type IconComponent = React.ComponentType<{ size?: number; color?: string }>;

interface ConfigItemProps {
  title: string;
  icon?: IconComponent;              
  color?: string;                    
  onPress?: () => void;
  rightAccessory?: React.ReactNode;
  textColor?: string;     // ✅ NOVO: cor do texto (ex: "$negative")

}

export const ConfigItem: React.FC<ConfigItemProps> = ({
  title,
  icon: LucideIcon,
  color,
  onPress,
  rightAccessory,
   textColor,           // ✅

}) => {
  return (
    <Pressable onPress={onPress} style={styles.configItem}>
      <HStack alignItems="center" space="md">
        {LucideIcon ? (
          <GlueBox style={styles.iconContainer} bgColor="$background100">
            <GSIcon as={LucideIcon} color={color ?? "$iconColor"} />
          </GlueBox>

        ) : null}

       <ConfigTitle flex={1} color={textColor ?? "$textPrimary"}>
          {title}
        </ConfigTitle>

        {rightAccessory ?? <GSIcon as={ChevronRight}/>}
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
