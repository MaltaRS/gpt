import { useState, useMemo } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
  HStack,
  VStack,
  Pressable,
  Box as GlueBox,
  Divider,
  Icon as GSIcon, // <- usar GSIcon para tokens em ícones SVG
} from "@/gluestackComponents";
import { useToken } from "@gluestack-style/react";

import { MainTitle } from "@/components/ui/MainTitle";
import { useNotifications } from "@/hooks/NotificationHook";
import { ProfileName, Paragraph, Title } from "@/components/typography";
import { useRouter } from "expo-router";
import {
  ChevronRight,
  Bell,
  ShieldCheck,
  MessageCircle,
  HandCoins,
  User,
  UserPlus,
  HelpCircle,
  LogOut,
  Lock,
  Globe,
  CircleAlert,
  BadgePercent,
  SunMoon,
} from "lucide-react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useGoogleAuth } from "@/Context/GoogleAuthProvider";
import { useAuth } from "@/Context/AuthProvider";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import ConfigItem from "@/components/config/ConfigItem";
import { BaseContainer } from "@/components/ui/BaseContainer";

const ConfigScreen = () => {
  // Só resolvemos HEX para componentes RN puros (MaterialIcons, StyleSheet)
  const [primaryDefault, gray100] = useToken("colors", [
    "primaryDefault",
    "gray100",
  ]);

  const router = useRouter();
  const { notificationsCount } = useNotifications();
  const { user } = useAuth();
  const { signOut } = useGoogleAuth();
  const { t } = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);

  const verifiedAt = user?.verifiedAt ?? null;
  const isVerified = verifiedAt !== null;

  const handleSignOut = async () => {
    setModalVisible(false);
    await signOut();
  };

  const styles = useMemo(
    () =>
      StyleSheet.create({
        profileContainer: {
          paddingVertical: 8,
        },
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

  return (
    <BaseContainer disableBottomSafePadding={true} statusBarStyle="auto">
      <VStack flex={1} gap="$2">
        <MainTitle
          title={t("config.title")}
          onPressNotifications={() => router.push("/notifications")}
          notificationsCount={notificationsCount}
          hide
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 36 }}
        >
          <VStack gap="$2">
            <GlueBox>
              <Pressable
                onPress={() => router.push(`/(profile)/${user?.uuid}`)}
                style={styles.profileContainer}
              >
                <HStack px="$1" flex={1} gap="$4" alignItems="center">
                  <GlueBox position="relative" width={82} height={82}>
                    <Avatar width={82} height={82}>
                      <AvatarFallbackText size="$2xl">
                        {user?.name}
                      </AvatarFallbackText>
                      <AvatarImage
                        source={user?.icon ? { uri: user.icon } : undefined}
                        alt={user?.name}
                      />
                    </Avatar>
                  </GlueBox>

                  <VStack flex={1} gap="$1">
                    <HStack alignItems="center" gap="$1">
                      <ProfileName
                        size="md"
                        numberOfLines={1}
                        style={{ flexShrink: 1 }}
                      >
                        {user?.name}
                      </ProfileName>

                      {isVerified && (
                        <MaterialIcons
                          name="verified"
                          size={12}
                          color={primaryDefault} // HEX ok em RN puro
                          style={{ marginTop: 2 }}
                        />
                      )}
                    </HStack>

                    <Paragraph size="sm">
                      {t("config.viewProfile")}
                    </Paragraph>
                  </VStack>

                  {/* Usa GSIcon para passar token direto */}
                  <GSIcon as={ChevronRight} size="sm" color="$gray300" />
                </HStack>
              </Pressable>
            </GlueBox>

            <Divider />

            <GlueBox px="$1" py="$2">
              <Title>{t("config.sections.theme")}</Title>
              <VStack space="xs" mt="$2">
                <ConfigItem
                  title={t("config.theme.darkMode")}
                  icon={SunMoon}
                  onPress={() => router.push("/(config)/(app)/themes")}
                />
              </VStack>
            </GlueBox>

            <Divider />

            <GlueBox px="$1" py="$2">
              <Title>{t("config.sections.messages")}</Title>
              <VStack space="xs" mt="$2">
                <ConfigItem
                  title={t("config.items.notifications")}
                  icon={Bell}
                  onPress={() =>
                    router.push("/(config)/(message)/notifications")
                  }
                />
                <ConfigItem
                  title={t("config.items.setValues")}
                  icon={BadgePercent}
                  onPress={() => router.push("/(config)/(message)/values")}
                />
                <ConfigItem
                  title={t("config.items.conversations")}
                  icon={MessageCircle}
                  onPress={() => router.push("/(config)/(message)/chatoptions")}
                />
              </VStack>
            </GlueBox>

            <Divider />

            <GlueBox px="$1" py="$2">
              <HStack alignItems="center">
                <Title>{t("config.sections.account")}</Title>
              </HStack>

              <VStack space="xs" mt="$2">
                <ConfigItem
                  title={t("config.items.accountType")}
                  icon={User}
                  onPress={() => router.push("/(config)/(account)/accountType")}
                />
                <ConfigItem
                  title={t("config.items.privacy")}
                  icon={ShieldCheck}
                  onPress={() => router.push("/(config)/(account)/privacy")}
                />
                <ConfigItem
                  title={t("config.items.security")}
                  icon={Lock}
                  onPress={() => router.push("/(config)/(account)/security")}
                />
              </VStack>
            </GlueBox>

            <Divider />

            <GlueBox px="$1" py="$2">
              <HStack alignItems="center">
                <Title>{t("config.sections.app")}</Title>
              </HStack>

              <VStack space="xs" mt="$2">
                <ConfigItem
                  title={t("config.items.help")}
                  icon={HelpCircle}
                  onPress={() => router.push("/(config)/(app)/help")}
                />
                <ConfigItem
                  title={t("config.items.language")}
                  icon={Globe}
                  onPress={() => router.push("/(config)/(app)/languages")}
                />
                <ConfigItem
                  title={t("config.items.inviteFriends")}
                  icon={UserPlus}
                  onPress={() => router.push("/(config)/(app)/invitefriends")}
                />
                {user?.invite && (
                  <ConfigItem
                    title={t("config.items.invitePersonalities")}
                    icon={HandCoins}
                    onPress={() =>
                      router.push("/(config)/(app)/invitepersonalities")
                    }
                  />
                )}
                {/* Agora pode passar token direto — ConfigItem usa GSIcon */}
                <ConfigItem
                  title={t("config.items.signOut")}
                  icon={LogOut}
                  color="$negative"
                  onPress={() => setModalVisible(true)}
                />
              </VStack>
            </GlueBox>
          </VStack>
        </ScrollView>
      </VStack>

      <ConfirmationModal
        isOpen={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={handleSignOut}
        title={t("config.modal.title")}
        message={t("config.modal.message")}
      />
    </BaseContainer>
  );
};

export default ConfigScreen;
