import { useToken } from "@gluestack-style/react";
import { useState, useCallback } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import {
  HStack,
  VStack,
  Text,
  Pressable,
  Box,
  Divider,
} from "@/gluestackComponents";
import { useRouter } from "expo-router";
import { ChevronRight, Download, Archive, Trash2 } from "lucide-react-native";
import { Colors } from "@/constants/Colors";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";

interface ConfigItemProps {
  title: string;
  icon?: any;
  color?: string;
  onPress?: () => void;
}

const ChatOptions = () => {
  const [text700, background100] = useToken("colors", ["text700", "background100"]);
  const router = useRouter();
  const { t } = useTranslation();

  const handleExport = useCallback(() => {
    // Implementar lógica de exportação
    console.log("Export chats");
  }, []);

  const handleArchiveAll = useCallback(() => {
    // Implementar lógica de arquivar todos
    console.log("Archive all chats");
  }, []);

  const handleDeleteAll = useCallback(() => {
    // Implementar lógica de deletar todos
    console.log("Delete all chats");
  }, []);

  const ConfigItem = useCallback(
    ({
      title,
      icon: Icon,
      color = Colors.gray800,
      onPress,
    }: ConfigItemProps) => (
      <Pressable onPress={onPress} style={styles.configItem}>
        <HStack alignItems="center" space="sm">
          {Icon && (
            <Box style={styles.iconContainer}>
              <Icon size={18} color={color} />
            </Box>
          )}
          <Text size="md" color={color} fontFamily="$Inter_400Regular" flex={1}>
            {title}
          </Text>
          <ChevronRight size={18} color={Colors.gray300} />
        </HStack>
      </Pressable>
    ),
    []
  );

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("chatOptions.title")} />
        <VStack gap="$4" mt="$2">
          <ConfigItem
            title={t("chatOptions.export")}
            icon={Download}
            onPress={handleExport}
          />
          <ConfigItem
            title={t("chatOptions.archiveAll")}
            icon={Archive}
            onPress={handleArchiveAll}
          />
          <ConfigItem
            title={t("chatOptions.deleteAll")}
            icon={Trash2}
            color="#FF3B30"
            onPress={handleDeleteAll}
          />
        </VStack>
      </VStack>
    </BaseContainer>
  );
};

const styles = StyleSheet.create({

  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.gray100,
  },
});

export default ChatOptions;
