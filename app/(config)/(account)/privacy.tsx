import { useState, useEffect, Fragment, useCallback, useRef } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useTranslation } from 'react-i18next';
import {
  HStack,
  VStack,
  Text,
  Pressable,
  Box as GlueBox,
  Divider,
} from "@/gluestackComponents";
import { useRouter } from "expo-router";
import {
  ChevronRight,
  Shield,
  Eye,
  EyeOff,
  BarChart3,
  Plane,
  UserX,
} from "lucide-react-native";
import HeaderContainer from "@/components/ui/HeaderContainer";

import { useSocket } from "@/Context/SocketProvider";
import { useSettings } from "@/hooks/SettingsHook";
import { Colors } from "@/constants/Colors";

import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { GoBack } from "@/components/ui/GoBack";
import { Paragraph } from "@/components/typography";

interface SectionTitleProps {
  title: string;
}

interface ConfigItemProps {
  title: string;
  icon?: any;
  color?: string;
  onPress?: () => void;
  hasSwitch?: boolean;
  switchValue?: boolean;
  onToggle?: (value: boolean) => void;
}

const PrivacyScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { settings, updateSettings } = useSettings();
  const { socket } = useSocket();
  const isInitialized = useRef(false);

  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [localSettings, setLocalSettings] = useState({
    showOnline: true,
    showLastUpdate: true,
    showStatistics: true,
    vacationMode: false,
  });

  useEffect(() => {
    if (settings && !isInitialized.current) {
      setLocalSettings({
        showOnline: settings.privacySettings?.showOnline ?? true,
        showLastUpdate: settings.privacySettings?.showLastUpdate ?? true,
        showStatistics: settings.privacySettings?.showStatistics ?? true,
        vacationMode: settings.privacySettings?.vacationMode ?? false,
      });
      setIsInitialLoading(false);
      isInitialized.current = true;
    }
  }, [settings]);

  const handleToggle = useCallback(
    async (key: string, value: boolean) => {
      const newSettings = { ...localSettings, [key]: value };
      setLocalSettings(newSettings);

      try {
        await updateSettings({ privacySettings: newSettings });

        if (key === "showOnline" && socket) {
          socket.emit("updateOnlineStatus", { showOnlineStatus: value });
        }
      } catch (error) {
        console.error("Error updating settings:", error);
        setLocalSettings(localSettings);
      }
    },
    [localSettings, updateSettings, socket]
  );

  const handleBlockedUsers = useCallback(() => {
    router.push("/(config)/(account)/listblockusers");
  }, [router]);


  const ConfigItem = useCallback(
    ({
      title,
      icon: Icon,
      color = Colors.gray800,
      onPress,
      hasSwitch = false,
      switchValue = false,
      onToggle,
    }: ConfigItemProps) => {
      const handleSwitchPress = useCallback(() => {
        if (onToggle) onToggle(!switchValue);
      }, [onToggle, switchValue]);

      return (
        <Pressable onPress={onPress} style={styles.configItem}>
          <HStack alignItems="center" space="md"  px="$1">
            {Icon && (
              <GlueBox style={styles.iconContainer}>
                <Icon size={18} color={color} />
              </GlueBox>
            )}
            <Paragraph
              size="md"
              color={color}
              flex={1}
            >
              {title}
            </Paragraph>
            {hasSwitch ? (
              <Pressable
                onPress={handleSwitchPress}
                style={[
                  styles.switchContainer,
                  {
                    backgroundColor: switchValue
                      ? Colors.primaryDefault
                      : Colors.gray200,
                  },
                ]}
              >
                <View
                  style={[
                    styles.switchThumb,
                    { transform: [{ translateX: switchValue ? 16 : 2 }] },
                  ]}
                />
              </Pressable>
            ) : (
              <ChevronRight size={18} color={Colors.gray300} />
            )}
          </HStack>
        </Pressable>
      );
    },
    []
  );

  const LoadingSkeleton = useCallback(
    () => (
      <VStack gap="$6">
        <VStack gap="$2">
          <SkeletonBox width={220} height={28} />
          <VStack bgColor="$white" pl="$4" borderRadius="$xl" elevation={2}>
            {[1, 2, 3, 4].map((item) => (
              <Fragment key={item}>
                <VStack
                  py="$4"
                  pr="$4"
                  alignItems="center"
                  justifyContent="space-between"
                  flexDirection="row"
                >
                  <SkeletonBox width={180} height={24} />
                  <SkeletonBox width={40} height={24} borderRadius="$full" />
                </VStack>
              </Fragment>
            ))}
          </VStack>
        </VStack>
      </VStack>
    ),
    []
  );

  const handleShowOnlineToggle = useCallback(
    (value: boolean) => handleToggle("showOnline", value),
    [handleToggle]
  );

  const handleShowLastUpdateToggle = useCallback(
    (value: boolean) => handleToggle("showLastUpdate", value),
    [handleToggle]
  );

  const handleShowStatisticsToggle = useCallback(
    (value: boolean) => handleToggle("showStatistics", value),
    [handleToggle]
  );

  const handleVacationModeToggle = useCallback(
    (value: boolean) => handleToggle("vacationMode", value),
    [handleToggle]
  );

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("privacySettings.title")} />

        <VStack mt="$2">
          <ConfigItem
            title={t("privacySettings.blocked")}
            icon={UserX}
            onPress={handleBlockedUsers}
          />
        </VStack>
        <Divider />

        {isInitialLoading ? (
          <LoadingSkeleton />
        ) : (
          <VStack gap="$4">
            <ConfigItem
              title={t("privacySettings.showOnline")}
              icon={Eye}
              hasSwitch
              switchValue={localSettings.showOnline}
              onToggle={handleShowOnlineToggle}
            />
            <ConfigItem
              title={t("privacySettings.showLastUpdate")}
              icon={EyeOff}
              hasSwitch
              switchValue={localSettings.showLastUpdate}
              onToggle={handleShowLastUpdateToggle}
            />
            <ConfigItem
              title={t("privacySettings.showStatistics")}
              icon={BarChart3}
              hasSwitch
              switchValue={localSettings.showStatistics}
              onToggle={handleShowStatisticsToggle}
            />
            <ConfigItem
              title={t("privacySettings.vacationMode")}
              icon={Plane}
              hasSwitch
              switchValue={localSettings.vacationMode}
              onToggle={handleVacationModeToggle}
            />
          </VStack>
        )}
      </VStack>
    </BaseContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    borderBottomWidth: 0,
  },

  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.gray100,
  },
  switchContainer: {
    width: 40,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    position: 'relative',
  },
  switchThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#ffffff",
    position: 'absolute',
  },

});

export default PrivacyScreen;
