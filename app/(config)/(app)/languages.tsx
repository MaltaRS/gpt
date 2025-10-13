import { useState, useCallback, useEffect } from "react";
import { StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import { useToken } from "@gluestack-style/react";

import { ConfigTitle, Paragraph, Title } from "@/components/typography";
import {
  VStack,
  HStack,
  Text,
  Pressable,
  Icon,
  Box,
  Divider,
} from "@/gluestackComponents";
import { Check, Globe } from "lucide-react-native";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { useLanguage } from "@/hooks/useLanguage";

import FrancaLogo from "@/assets/icons/franca.svg";
import BrasilLogo from "@/assets/icons/brasil.svg";
import MexicoLogo from "@/assets/icons/mexico.svg";
import ItaliaLogo from "@/assets/icons/italia.svg";
import EuaLogo from "@/assets/icons/eua.svg";
import PortugalLogo from "@/assets/icons/portugal.svg";
import RussianLogo from "@/assets/icons/russian.svg";
import SpanhaLogo from "@/assets/icons/spanha.svg";
import WorldLogo from "@/assets/icons/world.svg";

interface ConfigItemProps {
  title: string;
  icon?: any;
  color?: string;
  onPress?: () => void;
  hasSwitch?: boolean;
  switchValue?: boolean;
  onToggle?: (value: boolean) => void;
}

const LanguageItem = ({
  name,
  code,
  onSelect,
  isSelected,
  isDisabled,
}: {
  name: string;
  code: string;
  onSelect: (code: string) => void;
  isSelected: boolean;
  isDisabled?: boolean;
}) => {
  const iconColor = useToken("colors", "iconColor");
  const getFlag = (languageCode: string) => {
    const flags: Record<string, React.ReactNode> = {
      ptBR: <BrasilLogo width={20} height={20} />,
      ptPT: <PortugalLogo width={20} height={20} />,
      en: <EuaLogo width={20} height={20} />,
      es: <SpanhaLogo width={20} height={20} />,
      it: <ItaliaLogo width={20} height={20} />,
      fr: <FrancaLogo width={20} height={20} />,
      ru: <RussianLogo width={20} height={20} />,
      mx: <MexicoLogo width={20} height={20} />,
    };
    return flags[languageCode] ?? <WorldLogo width={20} height={20} />;
  };

  return (
    <Pressable
      onPress={() => onSelect(code)}
      disabled={isDisabled}
      style={[styles.languageItem, isDisabled && { opacity: 0.9 }]}
    >
      <HStack alignItems="center" space="md">
        <Box style={styles.iconContainer} bg="$background100">
          {getFlag(code)}
        </Box>
        <ConfigTitle
          size="md"
          color={isSelected  ? "$gray400" : "$gray800"}
          fontFamily={isSelected ? "$Inter_300Light" : "$Inter_400Regular"}
          flex={1}
        >
          {name}
        </ConfigTitle>
        {isSelected && <Icon as={Check} size="lg" color="$primaryDefault" />}
      </HStack>
    </Pressable>
  );
};

const ConfigItem = ({
  title,
  icon: IconComp,
  color = "$gray800",
  onPress,
  hasSwitch = false,
  switchValue = false,
  onToggle,
}: ConfigItemProps) => {
  const handleSwitchPress = useCallback(() => {
    onToggle?.(!switchValue);
  }, [onToggle, switchValue]);

  return (
    <Pressable onPress={onPress} style={styles.configItem}>
      <HStack alignItems="center" space="md">
        <Box style={styles.iconContainer} bg="$background100">
          {IconComp ? <Icon as={IconComp} size="lg" color="$iconColor" /> : <WorldLogo width={20} height={20} />}
        </Box>

        <ConfigTitle color={color} flex={1}>
          {title}
        </ConfigTitle>

        {hasSwitch && (
          <Pressable
            onPress={handleSwitchPress}
            bg={switchValue ? "$primaryBlue" : "$gray200"}
            style={styles.switchContainer}
          >
            <Box
              bg="$white"
              style={[
                styles.switchThumb,
                { transform: [{ translateX: switchValue ? 16 : 2 }] },
              ]}
            />
          </Pressable>
        )}
      </HStack>
    </Pressable>
  );
};

// ✅ Corrigido: robusto para pt_BR, pt, pt-PT etc. Fallback definido para ptBR
function normalizeSystemLang(code?: string):
  "ptBR" | "ptPT" | "en" | "es" | "it" | "fr" | "ru" {
  const c = (code || "").toLowerCase().replace(/_/g, "-"); // pt_BR -> pt-br
  const [base, region] = c.split("-");
  switch (base) {
    case "pt":
      return region === "pt" ? "ptPT" : "ptBR";
    case "en":
      return "en";
    case "es":
      return "es";
    case "it":
      return "it";
    case "fr":
      return "fr";
    case "ru":
      return "ru";
    default:
      return "ptBR";
  }
}

export default function IdiomScreen() {
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage, getSystemLanguage, isLoading: isLanguageLoading } = useLanguage();

  const [isSwitchOn, setIsSwitchOn] = useState(false);

  const languages = [
    { label: t("language.ptBR", "Português (Brasil)"), code: "ptBR" },
    { label: t("language.ptPT", "Português (Portugal)"), code: "ptPT" },
    { label: t("language.en", "English"), code: "en" },
    { label: t("language.es", "Español"), code: "es" },
    { label: t("language.it", "Italiano"), code: "it" },
    { label: t("language.fr", "Français"), code: "fr" },
    { label: t("language.ru", "Русский"), code: "ru" },
  ];

  // ✅ Sincroniza o switch com o idioma do device normalizado
  useEffect(() => {
    const sys = normalizeSystemLang(getSystemLanguage());
    setIsSwitchOn(currentLanguage === sys);
  }, [currentLanguage, getSystemLanguage]);

  const handleToggleSwitch = useCallback(
    async (value: boolean) => {
      setIsSwitchOn(value);
      if (value) {
        try {
          const systemLang = normalizeSystemLang(getSystemLanguage());
          await changeLanguage(systemLang);
        } catch (error) {
          console.error("language.autoError", error);
          setIsSwitchOn(false);
        }
      }
    },
    [changeLanguage, getSystemLanguage]
  );

  const handleSelectLanguage = useCallback(
    async (code: string) => {
      try {
        await changeLanguage(code);
        setIsSwitchOn(false);
      } catch (error) {
        console.error("language.changeError", error);
      }
    },
    [changeLanguage]
  );

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title={t("language.title", "Idioma")} />
        <VStack gap="$4" mt="$2">
          <ConfigItem
            title={t("language.autoTranslate", "Usar idioma do sistema")}
            icon={Globe}
            hasSwitch
            switchValue={isSwitchOn}
            onToggle={handleToggleSwitch}
          />
          <Divider />
          <Title>{t("language.interfaceLanguage", "Idioma da interface")}</Title>
          {languages.map((item) => (
            <LanguageItem
              key={item.code}
              name={item.label}
              code={item.code}
              onSelect={handleSelectLanguage}
              isSelected={currentLanguage === item.code}
              isDisabled={isLanguageLoading}
            />
          ))}
        </VStack>
      </VStack>
    </BaseContainer>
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
  configItem: {
    paddingVertical: 6,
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
});
