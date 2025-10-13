import React, { useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { Box, HStack, Pressable, Text, VStack, Icon } from "@/gluestackComponents";
import { ChevronRight, Download, Archive, Trash2 } from "lucide-react-native";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { IconBox } from "@/components/ui";
import { ConfigTitle } from "@/components/typography";


interface ConfigItemProps {
  title: string;
  icon?: React.ComponentType<any>; // usaremos via <Icon as={...} />
  iconColor?: string;              // ex.: "$text800", "$negative"
  onPress?: () => void;
}

const ChatOptions = () => {
  const { t } = useTranslation();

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
        },
      }),
    []
  );

  const Row = useCallback(
    ({ title, icon: IconCmp, iconColor, onPress }: ConfigItemProps) => (
      <Pressable onPress={onPress} style={styles.configItem}>
        <HStack alignItems="center" space="sm">
          {IconCmp ? (
            <IconBox 
              icon={IconCmp}  />
          ) : null}

          <ConfigTitle flex={1}>{title}</ConfigTitle>

          <Icon as={ChevronRight}  />
        </HStack>
      </Pressable>
    ),
    [styles]
  );

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("chatOptions.title")} />
        <VStack gap="$4" mt="$2">
          <Row title={t("chatOptions.export")} icon={Download} />
          <Row title={t("chatOptions.archiveAll")} icon={Archive} />
          <Row title={t("chatOptions.deleteAll")} icon={Trash2} iconColor="$negative" />
        </VStack>
      </VStack>
    </BaseContainer>
  );
};

export default ChatOptions;
