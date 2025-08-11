import { useState } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import {
  HStack,
  VStack,
  Text,
  Pressable,
} from "@/gluestackComponents";
import { useRouter } from "expo-router";
import { ChevronRight, Lock, KeyRound } from "lucide-react-native";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { Colors } from "@/constants/Colors";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { GoBack } from "@/components/ui/GoBack";

const ConfigSecurity = () => {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("security.title")} />

        <VStack gap="$4" mt="$2">
          <ConfigItem
            title={t("security.changePassword")}
            icon={Lock}
            onPress={() => router.push("/changePassword")}
          />
          <ConfigItem
            title={t("security.activate2fa")}
            icon={KeyRound}
            onPress={() => router.push("/configSecurity2fa")}
          />
        </VStack>
      </VStack>
    </BaseContainer>
  );
};

export default ConfigSecurity;

