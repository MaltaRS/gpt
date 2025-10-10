import React, { useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { useToken } from "@gluestack-style/react";
import { Box, HStack, Pressable, Text, VStack } from "@/gluestackComponents";
import { ChevronRight, Download, Archive, Trash2 } from "lucide-react-native";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";

interface ConfigItemProps {
  title: string;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  iconColor?: string;          // hex vindo de useToken
  onPress?: () => void;
}

const ChatOptions = () => {
  // Cores que o RN/ícones precisam como string real (hex)
  const [gray100, gray300, gray800, error500] = useToken("colors", [
    "gray100",
    "gray300",
    "gray800",
    "error500",
  ]);

  const { t } = useTranslation();

  // Stylesheet com valores resolvidos
  const styles = useMemo(
    () =>
      StyleSheet.create({
        configItem: { paddingVertical: 8 },
        iconContainer: {
          width: 36,
          height: 36,
          borderRadius: 18,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: gray100,
        },
      }),
    [gray100]
  );

  const Row = useCallback(
    ({ title, icon: IconCmp, iconColor, onPress }: ConfigItemProps) => (
      <Pressable onPress={onPress} style={styles.configItem}>
        <HStack alignItems="center" space="sm">
          {IconCmp ? (
            <Box style={styles.iconContainer}>
              <IconCmp size={18} color={iconColor ?? gray800} />
            </Box>
          ) : null}
          <Text size="md" color="$text800" flex={1}>
            {title}
          </Text>
          <ChevronRight size={18} color={gray300} />
        </HStack>
      </Pressable>
    ),
    [gray300, gray800, styles]
  );

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("chatOptions.title")} />
        <VStack gap="$4" mt="$2">
          <Row title={t("chatOptions.export")} icon={Download} />
          <Row title={t("chatOptions.archiveAll")} icon={Archive} />
          <Row
            title={t("chatOptions.deleteAll")}
            icon={Trash2}
            iconColor={error500}
          />
        </VStack>
      </VStack>
    </BaseContainer>
  );
};

export default ChatOptions;
