import { useEffect, useMemo, useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { useAppColorMode } from "@/src/theme/ColorModeProvider";
import { Colors } from "@/constants/Colors";
import { useToken } from "@gluestack-style/react";

import {
  VStack,
  HStack,
  Pressable,
  Box,
  Text,
  Divider,
  Icon,
} from "@/gluestackComponents";

import { Sun, Moon, Smartphone } from "lucide-react-native";

type Mode = "light" | "dark" | "system";

export default function ThemeScreen() {
  const { t } = useTranslation();
  const { preference, effectiveMode, setPreference } = useAppColorMode();
  const [gray800, background100] = useToken("colors", ["gray800", "background100"]);

  const [isSystemSwitchOn, setIsSystemSwitchOn] = useState(preference === "system");

  useEffect(() => {
    setIsSystemSwitchOn(preference === "system");
  }, [preference]);

  useEffect(() => {
    console.log(`[Theme] preference=${preference} | effectiveMode=${effectiveMode}`);
  }, [preference, effectiveMode]);

  const handleToggleSystem = useCallback(async (value: boolean) => {
    setIsSystemSwitchOn(value);
    if (value) {
      await setPreference("system");
    }
  }, [setPreference]);

  const handleSelect = useCallback(async (v: Exclude<Mode, "system">) => {
    await setPreference(v);
    setIsSystemSwitchOn(false); 
  }, [setPreference]);

  const isActive = (v: Exclude<Mode, "system">) =>
    preference !== "system" && preference === v;

  const toggleLabel = useMemo(
    () =>
      effectiveMode === "dark"
        ? t("themes.quickToggle.toLight", "Alternar para Claro")
        : t("themes.quickToggle.toDark", "Alternar para Escuro"),
    [effectiveMode, t]
  );

  return (
    <BaseContainer>
      <HeaderContainer title={t("config.theme.title")} />
      <VStack flex={1} mt="$6"  gap="$3">
        <ConfigRowWithSwitch
          title={t("themes.useSystem")}
          value={isSystemSwitchOn}
          onToggle={handleToggleSystem}
          IconLeft={Smartphone}
        />

        <Divider />

        <VStack bg="$background0">
          <CheckboxRow
            label={t("themes.options.light")}
            checked={isActive("light")}
            onPress={() => handleSelect("light")}
            IconLeft={Sun}
            withDivider
          />
          <CheckboxRow
            label={t("themes.options.dark")}
            checked={isActive("dark")}
            onPress={() => handleSelect("dark")}
            IconLeft={Moon}
          />
        </VStack>
      </VStack>
    </BaseContainer>
  );
}

function ConfigRowWithSwitch({
  title,
  value,
  onToggle,
  IconLeft,
}: {
  title: string;
  value: boolean;
  onToggle: (val: boolean) => void;
  IconLeft?: any; 
}) {
  return (
    <HStack
      alignItems="center"
      justifyContent="space-between"
      bg="$background0"
      py="$4"
    >
      <HStack alignItems="center" space="md">
        {IconLeft ? (
          <Box style={styles.iconContainer}  bg="$background100">
            <Icon as={IconLeft} size="md" color="$gray800" />
          </Box>
        ) : null}
        <Text size="md">{title}</Text>
      </HStack>

      <Pressable
        onPress={() => onToggle(!value)}
        style={[
          styles.switchContainer,
          { backgroundColor: value ? Colors.primaryDefault : "#E5E7EB" },
        ]}
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
      >
        <View
          style={[
            styles.switchThumb,
            { transform: [{ translateX: value ? 18 : 2 }] },
          ]}
        />
      </Pressable>
    </HStack>
  );
}

function CheckboxRow({
  label,
  checked,
  onPress,
  IconLeft,
  withDivider = false,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
  IconLeft?: any;
  withDivider?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onPress}
      py="$4"
      $hover={{ bg: "$background50" }}
    >
      <HStack justifyContent="space-between" alignItems="center">
        <HStack alignItems="center" space="md">
          {IconLeft ? (
            <Box style={styles.iconContainer} bg="$background100">
              <Icon as={IconLeft} size="md" color="$gray800" />
            </Box>
          ) : null}
          <Text
            size="md"
            fontWeight={checked ? "$medium" : "$normal"}
            color={checked ? "$text900" : "$text700"}
          >
            {label}
          </Text>
        </HStack>

        <Box
          width="$5"
          height="$5"
          borderRadius="$xl"
          borderWidth={2}
          borderColor={checked ? "$bluePrimary" : "$borderLight300"}
          alignItems="center"
          justifyContent="center"
          bg={checked ? "$bluePrimary" : "transparent"}
        >
          {checked ? (
            <Text size="xs" color="$text0">
              ✓
            </Text>
          ) : null}
        </Box>
      </HStack>
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: "#ffffff",
    position: "absolute",
  },
});
