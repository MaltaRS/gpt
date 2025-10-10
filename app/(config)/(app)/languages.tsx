import { useState, useCallback, useEffect } from "react";
import { View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import { Paragraph, Title } from "@/components/typography";

import { VStack, HStack, Text, Pressable, Icon, Box, Divider, useToken } from "@/gluestackComponents";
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
  const [gray100] = useToken("colors", ["gray100"]);

  const getFlag = (languageCode: string) => {
    const flags: Record<string, React.ReactNode> = {
      ptBR: <BrasilLogo width={20} height={20} />,
      ptPT: <PortugalLogo width={20} height={20} />,
      en: <EuaLogo width={20} height={20} />,
      es: <SpanhaLogo width={20} height={20} />,
      it: <ItaliaLogo width={20} height={20} />,
      fr: <FrancaLogo width={20} height={20} />,
      ru: <RussianLogo width={20} height={20} />,
    };
    return flags[languageCode] ?? <WorldLogo width={20} height={20} />;
  };

  return (
    <Pressable
      onPress={() => onSelect(code)}
      disabled={isDisabled}
      style={styles.languageItem}
      opacity={isDisabled ? 0.6 : 1}
    >
      <HStack alignItems="center" space="md">
        <Box style={[styles.iconContainer, { backgroundColor: gray100 }]}>
          {getFlag(code)}
        </Box>
        <Text
          size="md"
          color={isDisabled ? "$gray600" : "$gray800"}
          fontFamily={isSelected ? "$Inter_600SemiBold" : "$Inter_400Regular"}
          flex={1}
        >
          {name}
        </Text>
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
  const [primaryDefault, gray200, gray100, white] = useToken("colors", [
    "primaryDefault",
    "gray200",
    "gray100",
    "white",
  ]);

  const handleSwitchPress = useCallback(() => {
    onToggle?.(!switchValue);
  }, [onToggle, switchValue]);

  return (
    <Pressable onPress={onPress} style={styles.configItem}>
      <HStack alignItems="center" space="md">
        <Box style={[styles.iconContainer, { backgroundColor: gray100 }]}>
          {IconComp ? <Icon as={IconComp} size="lg" color="$gray800" /> : <WorldLogo width={20} height={20} />}
        </Box>
        <Paragraph color={color} flex={1}>
          {title}
        </Paragraph>
        {hasSwitch && (
          <Pressable
            onPress={handleSwitchPress}
            style={[
              styles.switchContainer,
              { backgroundColor: switchValue ? primaryDefault : gray200 },
            ]}
          >
            <View
              style={[
                styles.switchThumb,
                { backgroundColor: white, transform: [{ translateX: switchValue ? 16 : 2 }] },
              ]}
            />
          </Pressable>
        )}
      </HStack>
    </Pressable>
  );
};

function normalizeSystemLang(code: string): string {
  const c = code.toLowerCase();
  if (c.startsWith("pt-br")) return "ptBR";
  if (c.startsWith("pt-pt") || c === "pt") return "ptPT";
  if (c.startsWith("en")) return "en";
  if (c.startsWith("es")) return "es";
  if (c.startsWith("it")) return "it";
  if (c.startsWith("fr")) return "fr";
  if (c.startsWith("ru")) return "ru";
  return "en";
}

export default function LanguagesScreen() {
  const { t } = useTranslation();
  const { currentLanguage, changeLanguage, getSystemLanguage, isLoading: isLanguageLoading } = useLanguage();

  const [isSwitchOn, setIsSwitchOn] = useState(false);

  useEffect(() => {
    const sys = normalizeSystemLang(getSystemLanguage());
    setIsSwitchOn(currentLanguage === sys);
  }, [currentLanguage, getSystemLanguage]);

  const languages = [
    { label: t("language.ptBR", "Português (Brasil)"), code: "ptBR" },
    { label: t("language.ptPT", "Português (Portugal)"), code: "ptPT" },
    { label: t("language.en", "English"), code: "en" },
    { label: t("language.es", "Español"), code: "es" },
    { label: t("language.it", "Italiano"), code: "it" },
    { label: t("language.fr", "Français"), code: "fr" },
    { label: t("language.ru", "Русский"), code: "ru" },
  ];

  const handleToggleSwitch = useCallback(
    async (value: boolean) => {
      setIsSwitchOn(value);
      if (value) {
        try {
          const systemLang = normalizeSystemLang(getSystemLanguage());
          await changeLanguage(systemLang);
        } catch (error) {
          console.error("Erro ao ativar idioma automático:", error);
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
        console.error("Erro ao trocar idioma:", error);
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
  languageItem: {
    paddingVertical: 10,
  },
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