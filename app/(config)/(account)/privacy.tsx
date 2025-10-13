import { useToken } from "@gluestack-style/react";
import { useState, useEffect, useCallback, useRef } from "react";
import { StyleSheet, Platform, TouchableOpacity } from "react-native";
import { useTranslation } from "react-i18next";
import {
  HStack,
  VStack,
  Text,
  Pressable,
  Box as GlueBox,
  Divider,
  Icon, // <= IMPORTANTE: usar Icon do Gluestack para aceitar tokens
} from "@/gluestackComponents";
import { useRouter } from "expo-router";
import {
  ChevronRight,
  UserX,
  Eye,
  EyeOff,
  BarChart3,
  Plane,
  Calendar,
  Clock,
} from "lucide-react-native";
import HeaderContainer from "@/components/ui/HeaderContainer";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Notice } from "@/components/ui/Notice";

import { useSocket } from "@/Context/SocketProvider";
import { useSettings } from "@/hooks/SettingsHook";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Paragraph } from "@/components/typography";

interface ConfigItemProps {
  title: string;
  icon?: any;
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

  const [
    gray50,
    gray100,
    gray200,
    gray300,
    gray500,
    gray700,
    gray800,
    white,
    primaryDefault,
  ] = useToken("colors", [
    "gray50",
    "gray100",
    "gray200",
    "gray300",
    "gray500",
    "gray700",
    "gray800",
    "white",
    "primaryDefault",
  ]);

  const [isInitialLoading, setIsInitialLoading] = useState(true);

  const [localSettings, setLocalSettings] = useState({
    showOnline: true,
    showLastUpdate: true,
    showStatistics: true,
    vacationMode: false,
    vacationStartDate: new Date(),
    vacationEndDate: new Date(),
    vacationStartTime: new Date(),
    vacationEndTime: new Date(),
  });

  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<"date" | "time">("date");
  const [pickerTarget, setPickerTarget] = useState<"start" | "end">("start");

  useEffect(() => {
    if (settings && !isInitialized.current) {
      const today = new Date();

      const startDate = settings.privacySettings?.vacationStartDate
        ? new Date(settings.privacySettings.vacationStartDate)
        : today;

      const defaultEndDate = new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
      const endDate = settings.privacySettings?.vacationEndDate
        ? new Date(settings.privacySettings.vacationEndDate)
        : defaultEndDate;

      const startTime = settings.privacySettings?.vacationStartTime
        ? new Date(settings.privacySettings.vacationStartTime)
        : today;

      const endTime = settings.privacySettings?.vacationEndTime
        ? new Date(settings.privacySettings.vacationEndTime)
        : startTime;

      setLocalSettings({
        showOnline: settings.privacySettings?.showOnline ?? true,
        showLastUpdate: settings.privacySettings?.showLastUpdate ?? true,
        showStatistics: settings.privacySettings?.showStatistics ?? true,
        vacationMode: settings.privacySettings?.vacationMode ?? false,
        vacationStartDate: startDate,
        vacationEndDate: endDate,
        vacationStartTime: startTime,
        vacationEndTime: endTime,
      });
      setIsInitialLoading(false);
      isInitialized.current = true;
    }
  }, [settings]);

  const handleSettingUpdate = useCallback(
    async (updates: Partial<typeof localSettings>) => {
      const prev = localSettings;
      const next = { ...localSettings, ...updates };
      setLocalSettings(next);

      try {
        await updateSettings({ privacySettings: next });
        if (updates.showOnline !== undefined && socket) {
          socket.emit("updateOnlineStatus", {
            showOnlineStatus: updates.showOnline,
          });
        }
      } catch (error) {
        console.error("Error updating settings:", error);
        setLocalSettings(prev);
      }
    },
    [localSettings, updateSettings, socket]
  );

  const handleDateTimePress = (mode: "date" | "time", target: "start" | "end") => {
    setPickerMode(mode);
    setPickerTarget(target);
    setShowDateTimePicker(true);
  };

  const handleDateTimeChange = (event: any, selectedValue?: Date) => {
    setShowDateTimePicker(Platform.OS === "ios");
    if (selectedValue) {
      const updates: Partial<typeof localSettings> = {};
      if (pickerMode === "date") {
        if (pickerTarget === "start") {
          updates.vacationStartDate = selectedValue;
          if (selectedValue > localSettings.vacationEndDate) {
            updates.vacationEndDate = selectedValue;
          }
        } else {
          updates.vacationEndDate = selectedValue;
        }
      } else {
        if (pickerTarget === "start") {
          updates.vacationStartTime = selectedValue;
          if (
            localSettings.vacationStartDate.toDateString() ===
              localSettings.vacationEndDate.toDateString() &&
            selectedValue > localSettings.vacationEndTime
          ) {
            updates.vacationEndTime = selectedValue;
          }
        } else {
          updates.vacationEndTime = selectedValue;
        }
      }
      handleSettingUpdate(updates);
    }
  };

  const handleBlockedUsers = useCallback(() => {
    router.push("/(config)/(account)/listblockusers");
  }, [router]);

  const ConfigItem = useCallback(
    ({
      title,
      icon: IconCmp,
      onPress,
      hasSwitch = false,
      switchValue = false,
      onToggle,
    }: ConfigItemProps) => {
      return (
        <Pressable onPress={onPress} style={styles.configItem}>
          <HStack alignItems="center" space="md" px="$1">
            {IconCmp && (
              <GlueBox style={styles.iconContainer} bg="$gray100">
               <Icon as={IconCmp} />
              </GlueBox>
            )}

            <Paragraph size="md" color="$gray800" flex={1}>
              {title}
            </Paragraph>

            {hasSwitch ? (
              <Pressable 
                bg={switchValue ? "$primaryDefault" : "$gray300"}
                onPress={() => onToggle && onToggle(!switchValue)}
                style={[
                  styles.switchContainer,
              
                ]}
                accessibilityRole="switch"
                accessibilityState={{ checked: switchValue }}
              >
                <GlueBox bg="$gray100"
                  style={[
                    styles.switchThumb,
                    {
                      
                      transform: [{ translateX: switchValue ? 16 : 2 }],
                    },
                  ]}
                />
              </Pressable>
            ) : (
              <Icon as={ChevronRight} />
            )}
          </HStack>
        </Pressable>
      );
    },
    [primaryDefault, gray200, gray300, white]
  );

  const DateTimeSelector = ({
    label,
    value,
    onPress,
    icon: IconCmp,
  }: {
    label: string;
    value: string;
    onPress: () => void;
    icon: any;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.dateInput,
        { borderColor: gray200, backgroundColor: gray50 },
      ]}
    >
      <VStack>
        <Text size="xs" color="$gray500">
          {label}
        </Text>
        <Text size="sm" color="$gray800">
          {value}
        </Text>
      </VStack>
      {/* Aqui pode ser HEX resolvido, pois é RN puro; se preferir token, use <Icon as={IconCmp} ... /> */}
      <IconCmp size={18} color={gray500} />
    </TouchableOpacity>
  );

  const LoadingSkeleton = () => (
    <VStack>
      <GlueBox
        style={{ height: 200, backgroundColor: gray100, borderRadius: 8 }}
      />
    </VStack>
  );

  const getPickerValue = () => {
    if (pickerMode === "date") {
      return pickerTarget === "start"
        ? localSettings.vacationStartDate
        : localSettings.vacationEndDate;
    }
    return pickerTarget === "start"
      ? localSettings.vacationStartTime
      : localSettings.vacationEndTime;
  };

  const getMinimumDate = () => {
    if (pickerMode === "date") {
      return pickerTarget === "end"
        ? localSettings.vacationStartDate
        : new Date();
    }
    if (
      pickerTarget === "end" &&
      localSettings.vacationStartDate.toDateString() ===
        localSettings.vacationEndDate.toDateString()
    ) {
      return localSettings.vacationStartTime;
    }
    return undefined;
  };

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
              onToggle={(value) => handleSettingUpdate({ showOnline: value })}
            />
            <ConfigItem
              title={t("privacySettings.showLastUpdate")}
              icon={EyeOff}
              hasSwitch
              switchValue={localSettings.showLastUpdate}
              onToggle={(value) =>
                handleSettingUpdate({ showLastUpdate: value })
              }
            />
            <ConfigItem
              title={t("privacySettings.showStatistics")}
              icon={BarChart3}
              hasSwitch
              switchValue={localSettings.showStatistics}
              onToggle={(value) =>
                handleSettingUpdate({ showStatistics: value })
              }
            />
            <ConfigItem
              title={t("privacySettings.vacationMode")}
              icon={Plane}
              hasSwitch
              switchValue={localSettings.vacationMode}
              onToggle={(value) =>
                handleSettingUpdate({ vacationMode: value })
              }
            />

            {localSettings.vacationMode && (
              <VStack style={styles.dateInputContainer} space="md">
                <Text fontFamily="$Inter_500Medium" color="$gray700" size="md">
                  {t("privacySettings.vacationPeriod")}
                </Text>

                <HStack justifyContent="space-between">
                  <DateTimeSelector
                    label={t("common.from")}
                    value={localSettings.vacationStartDate.toLocaleDateString(
                      "pt-BR"
                    )}
                    onPress={() => handleDateTimePress("date", "start")}
                    icon={Calendar}
                  />
                  <DateTimeSelector
                    label={t("common.to")}
                    value={localSettings.vacationEndDate.toLocaleDateString(
                      "pt-BR"
                    )}
                    onPress={() => handleDateTimePress("date", "end")}
                    icon={Calendar}
                  />
                </HStack>

                <HStack justifyContent="space-between">
                  <DateTimeSelector
                    label={t("common.startTime")}
                    value={localSettings.vacationStartTime.toLocaleTimeString(
                      "pt-BR",
                      { hour: "2-digit", minute: "2-digit" }
                    )}
                    onPress={() => handleDateTimePress("time", "start")}
                    icon={Clock}
                  />
                  <DateTimeSelector
                    label={t("common.endTime")}
                    value={localSettings.vacationEndTime.toLocaleTimeString(
                      "pt-BR",
                      { hour: "2-digit", minute: "2-digit" }
                    )}
                    onPress={() => handleDateTimePress("time", "end")}
                    icon={Clock}
                  />
                </HStack>

                <Notice
                  title={t("privacySettings.vacationPeriodTitle")}
                  description={t("privacySettings.vacationWarning")}
                  iconName="alert-circle"
                />
              </VStack>
            )}
          </VStack>
        )}
      </VStack>

      {showDateTimePicker && (
        <DateTimePicker
          testID="dateTimePicker"
          value={getPickerValue()}
          mode={pickerMode}
          is24Hour
          display="default"
          onChange={handleDateTimeChange}
          minimumDate={getMinimumDate()}
        />
      )}
    </BaseContainer>
  );
};

const styles = StyleSheet.create({
  configItem: { paddingVertical: 8 },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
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
    position: "absolute",
  },
  dateInputContainer: { marginTop: 8, paddingHorizontal: 4 },
  dateInput: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    width: "48%",
  },
});

export default PrivacyScreen;
