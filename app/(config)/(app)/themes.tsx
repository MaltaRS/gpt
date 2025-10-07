import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { useAppColorMode } from "@/src/theme/ColorModeProvider";

// Gluestack components
import {
  VStack,
  HStack,
  Pressable,
  Box,
  Text,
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

  return (
    <BaseContainer>
      <HeaderContainer title={t("config.theme.title")} />
      <VStack flex={1} mt="$6">
        <VStack bg="$background0" rounded="$xl" borderWidth={1} borderColor="$borderLight300">
          <OptionRow
            label={t("themes.options.dark", "Escuro")}
            value="dark"
            active={isActive("dark")}
            onPress={() => setPreference("dark")}
          />
          <OptionRow
            label={t("themes.options.system", "Sistema")}
            value="system"
            active={isActive("system")}
            onPress={() => setPreference("system")}
            // borda inferior porque não é o último
            withDivider
          />
          <OptionRow
            label={t("themes.options.light", "Claro")}
            value="light"
            active={isActive("light")}
            onPress={() => setPreference("light")}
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
}: {
  label: string;
  value: Mode;
  active: boolean;
  onPress: () => void;
  withDivider?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      py="$4"
      px="$4"
      borderBottomWidth={withDivider ? 1 : 0}
      borderBottomColor="$borderLight200"
      $hover={{ bg: "$background50" }}
    >
      <HStack justifyContent="space-between" alignItems="center">
        <Text
          size="md"
          fontWeight={active ? "$medium" : "$normal"}
          color={active ? "$text900" : "$text700"}
        >
          {label}
        </Text>

        {/* Indicador estilo “radio” */}
        <Box
          width="$5"
          height="$5"
          borderRadius="$full"
          borderWidth={2}
          borderColor={active ? "$primary600" : "$borderLight300"}
          alignItems="center"
          justifyContent="center"
          bg={active ? "$primary600" : "transparent"}
        >
          {active ? (
            <Text size="xs" color="$textInverse">{/* check visual simples */}
              ✓
            </Text>
          ) : null}
        </Box>
      </HStack>
    </Pressable>
  );
}
