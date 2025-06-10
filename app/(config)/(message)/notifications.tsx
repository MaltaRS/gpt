import { useState, useEffect, useRef } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import {
  VStack,
  HStack,
  Text,
  Pressable,
  Box as GlueBox,
  Divider,
} from "@/gluestackComponents";
import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";
import { useSettings } from "@/hooks/SettingsHook";
import { SkeletonBox } from "@/components/utils/SkeletonBox";
import { Bell, MessageCircle, CircleDollarSign, ShieldQuestion } from "lucide-react-native";
import { Colors } from "@/constants/Colors";

// Título de seção padronizado
const SectionTitle = ({ title }: { title: string }) => (
  <HStack alignItems="center" space="md" my="$3" px="$1">
    <Text
      fontSize={16}
      fontFamily="$Inter_500Medium"
      color="$gray700"
      lineHeight={20}
      fontWeight="$bold"
      letterSpacing={0.5}
    >
      {title}
    </Text>
  </HStack>
);

// Item de configuração com ícone e switch
const ConfigItem = ({
  title,
  Icon,
  value,
  onToggle,
}: {
  title: string;
  Icon: React.ComponentType<{ size: number; color: string }>;
  value: boolean;
  onToggle: (v: boolean) => void;
}) => (
  <Pressable onPress={() => onToggle(!value)} style={styles.configItem}>
    <HStack alignItems="center" space="md">
      <GlueBox style={styles.iconContainer}>
        <Icon size={18} color="#4A4A4A" />
      </GlueBox>
      <Text fontSize={16} fontFamily="$Inter_400Regular" color="$gray800" flex={1}>
        {title}
      </Text>
      <View
        style={[
          styles.switchContainer,
          { backgroundColor: value ? Colors.primaryDefault : Colors.gray200 },
        ]}
      >
        <View
          style={[
            styles.switchThumb,
            { transform: [{ translateX: value ? 16 : 2 }] },
          ]}
        />
      </View>
    </HStack>
  </Pressable>
);

// Skeleton para tela de loading
const LoadingSkeleton = () => (
  <VStack gap="$6">
    {[0, 1].map((section) => (
      <VStack key={section} gap="$2">
        <SkeletonBox width={200} height={28} />
        <VStack bgColor="$white" pl="$4" borderRadius="$xl" elevation={2}>
          {[1, 2].map((idx) => (
            <View key={idx}>
              <HStack py="$4" pr="$4" alignItems="center" justifyContent="space-between">
                <SkeletonBox width={180} height={24} />
                <SkeletonBox width={40} height={24} borderRadius="$full" />
              </HStack>
              {idx === 1 && <Divider bg="#F0F0F0" h={1} />}
            </View>
          ))}
        </VStack>
        {section === 0 && <Divider bg="#F0F0F0" h={1} />}
      </VStack>
    ))}
  </VStack>
);

const ConfigNotifications = () => {
  const { t } = useTranslation();
  const { settings, updateSettings } = useSettings();
  const hasInit = useRef(false);
  const [loading, setLoading] = useState(true);
  const [local, setLocal] = useState({
    messageNotifications: true,
    messageSolicitationNotifications: true,
    paymentNotifications: true,
    supportNotifications: true,
  });

  // Carrega configurações uma vez
  useEffect(() => {
    if (!hasInit.current && settings) {
      setLocal({
        messageNotifications: settings.customSettings?.notifications?.messages ?? true,
        messageSolicitationNotifications: settings.customSettings?.notifications?.messageSolicitation ?? true,
        paymentNotifications: settings.customSettings?.notifications?.payments ?? true,
        supportNotifications: settings.customSettings?.notifications?.support ?? true,
      });
      setLoading(false);
      hasInit.current = true;
    }
  }, [settings]);

  const handleToggle = async (key: keyof typeof local, value: boolean) => {
    const updated = { ...local, [key]: value };
    setLocal(updated);

    try {
      await updateSettings({
        customSettings: {
          ...settings?.customSettings,
          notifications: {
            ...settings?.customSettings?.notifications,
            messages: updated.messageNotifications,
            messageSolicitation: updated.messageSolicitationNotifications,
            payments: updated.paymentNotifications,
            support: updated.supportNotifications,
          },
        },
      });
    } catch (err) {
      console.error("Falha ao atualizar notificações", err);
      // opcional: reverter estado local
      setLocal(local);
    }
  };

  return (
    <BaseContainer backgroundColor="$white">
      <VStack flex={1}>
        <HeaderContainer title={t("notifications.title")} />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {loading ? (
            <LoadingSkeleton />
          ) : (
            <>
              <GlueBox px="$1" py="$4">
                <SectionTitle title={t("notifications.sectionMessages")} />
                <ConfigItem
                  title={t("notifications.showNotifications")}
                  Icon={Bell}
                  value={local.messageNotifications}
                  onToggle={(v) => handleToggle("messageNotifications", v)}
                />
              </GlueBox>
              <Divider bg="#F0F0F0" h={1} />

              <GlueBox px="$1" py="$2">
                <SectionTitle title={t("notifications.sectionEmail")} />
                <VStack space="xs">
                  <ConfigItem
                    title={t("notifications.solicitation")}
                    Icon={MessageCircle}
                    value={local.messageSolicitationNotifications}
                    onToggle={(v) => handleToggle("messageSolicitationNotifications", v)}
                  />
                  <ConfigItem
                    title={t("notifications.payments")}
                    Icon={CircleDollarSign}
                    value={local.paymentNotifications}
                    onToggle={(v) => handleToggle("paymentNotifications", v)}
                  />
                  <ConfigItem
                    title={t("notifications.support")}
                    Icon={ShieldQuestion}
                    value={local.supportNotifications}
                    onToggle={(v) => handleToggle("supportNotifications", v)}
                  />
                </VStack>
              </GlueBox>
            </>
          )}
        </ScrollView>
      </VStack>
    </BaseContainer>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 36,
  },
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
  switchContainer: {
    width: 40,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    position: "relative",
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    position: "absolute",
  },
});

export default ConfigNotifications;
