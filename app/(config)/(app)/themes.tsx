import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { useAppColorMode } from "@/src/theme/ColorModeProvider";
import { StyleSheet, View } from "react-native";
import { Colors } from "@/constants/Colors";
import { Monitor, Moon, Sun } from "lucide-react-native";

import {
  VStack,
  HStack,
  Pressable,
  Box,
  Text,
  Icon
} from "@/gluestackComponents";

type Mode = "light" | "dark" | "system";

export default function ThemeScreen() {
  const { t } = useTranslation();
  const { preference, effectiveMode, setPreference } = useAppColorMode();

  // Loga sempre que mudar (para debug)
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log(`[Theme] preference=${preference} | effectiveMode=${effectiveMode}`);
  }, [preference, effectiveMode]);

  // Rótulo de atalho (se quiser um botão rápido de alternância)
  const toggleLabel = useMemo(
    () => (effectiveMode === "dark" ? t("themes.quickToggle.toLight", "Alternar para Claro")
                                    : t("themes.quickToggle.toDark", "Alternar para Escuro")),
    [effectiveMode, t]
  );

  const isActive = (v: Mode) => preference === v;
  const isSystemOn = preference === "system";
  const isDimmed = (mode: Mode) => preference !== mode;


const handleSystemToggle = (value: boolean) => {
  if (value) {
    setPreference("system");
  } else {
    // escolha um fallback ao desligar o “seguir sistema”
    setPreference("dark");
  }
};



  return (
    <BaseContainer>
      <HeaderContainer title={t("config.theme.title")} />
      <VStack flex={1} mt="$6">
        <VStack bg="$background0" rounded="$xl" >

            <OptionRow
              label={t("themes.options.system", "Sistema")}
              value="system"
              iconCmp={Monitor}
              isSystemSwitch
              switchValue={isSystemOn}
              onToggleSwitch={handleSystemToggle}
              dimmed={isDimmed("system")}
              withDivider
            />

            <OptionRow
              label={t("themes.options.dark", "Escuro")}
              value="dark"
              iconCmp={Moon}
              active={isActive("dark")}
              onPress={() => setPreference("dark")}
              dimmed={isDimmed("dark")}
            />

            <OptionRow
              label={t("themes.options.light", "Claro")}
              value="light"
              iconCmp={Sun}
              active={isActive("light")}
              onPress={() => setPreference("light")}
              dimmed={isDimmed("light")}
          />


        </VStack>
      </VStack>
    </BaseContainer>
  );
}

function OptionRow({
  label,
  value,
  active,
  onPress,
  withDivider = false,
  // novos props para o caso “Sistema”
  isSystemSwitch = false,
  switchValue = false,
  onToggleSwitch,
  // novo: dimming quando NÃO é o selecionado
  dimmed = false,
  iconCmp: IconCmp,             

  
}: {
  label: string;
  value: Mode;
  active?: boolean;
  onPress?: () => void;
  withDivider?: boolean;
  isSystemSwitch?: boolean;
  switchValue?: boolean;
  onToggleSwitch?: (v: boolean) => void;
  dimmed?: boolean;
  iconCmp?: any;                 
            

}) {
  const handleSwitchPress = () => {
    onToggleSwitch?.(!switchValue);
  };

  return (
   <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!(active || (isSystemSwitch && switchValue)) }}
      onPress={isSystemSwitch ? undefined : onPress}
      py="$4"
      borderBottomWidth={withDivider ? 1 : 0}
      borderBottomColor="$borderLight200"
      $hover={{ bg: "$background50" }}
      style={{ opacity: dimmed ? 0.55 : 1 }}
    >

      <HStack justifyContent="space-between" alignItems="center" w="$full">
  {/* ESQUERDA: ícone + label */}
  <HStack alignItems="center" space="md" flex={1} minWidth={0}>
    {IconCmp ? (
      <Box style={styles.iconContainer}>
        <Icon
          as={IconCmp}
          size="lg"
          color={dimmed ? Colors.gray500 : Colors.gray800}
        />
      </Box>
    ) : null}

    <Text
      size="md"
      fontWeight={active ? "$medium" : "$normal"}
      color={active ? "$text900" : "$text700"}
      numberOfLines={1}
      ellipsizeMode="tail"
    >
      {label}
    </Text>
  </HStack>

  {/* DIREITA: controle (switch ou radio) */}
  {isSystemSwitch ? (
    <Pressable
      onPress={handleSwitchPress}
      style={[
        styles.switchContainer,
        { backgroundColor: switchValue ? Colors.primaryDefault : Colors.gray200 },
      ]}
      accessibilityRole="switch"
      accessibilityState={{ checked: switchValue }}
    >
      <View
        style={[
          styles.switchThumb,
          { transform: [{ translateX: switchValue ? 16 : 2 }] },
        ]}
      />
    </Pressable>
  ) : (
    <Box
      width="$5"
      height="$5"
      borderRadius="$full"
      borderWidth={2}
      borderColor={active ? "$primary600" : "$borderLight300"}
      alignItems="center"
      justifyContent="center"
      bg={active ? "$primary600" : "transparent"}
      ml="$2"
    >
      {active ? <Text size="xs" color="$textInverse">✓</Text> : null}
    </Box>
  )}
</HStack>


      
    </Pressable>
  );
}


const styles = StyleSheet.create({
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
  iconContainer: {
  width: 36,
  height: 36,
  borderRadius: 18,
  alignItems: "center",
  justifyContent: "center",
  backgroundColor: Colors.gray100,
},
});
