import { ScrollView, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import {
  HStack,
  VStack,
  Text,
  Pressable,
} from "@/gluestackComponents";
import { useRouter } from "expo-router";
import { ChevronRight, FileText, Shield } from "lucide-react-native";
import { Colors } from "@/constants/Colors";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";

const About = () => {
  const router = useRouter();
  const { t } = useTranslation();

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("about.title")} />
        <VStack gap="$4" mt="$2">
          <ConfigItem
            title={t("about.terms")}
            icon={FileText}
            onPress={() => router.push("/(config)/(app)/terms")}
          />
          <ConfigItem
            title={t("about.privacy")}
            icon={Shield}
            onPress={() => router.push("/(config)/(app)/privacy")}
          />
        </VStack>
      </VStack>
    </BaseContainer>
  );
};

const styles = StyleSheet.create({
  configItem: {
    paddingVertical: 12,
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

export default About;
