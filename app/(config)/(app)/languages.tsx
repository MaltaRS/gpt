import { useState, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";

import  { Caption, Heading, Label, ProfileName, Paragraph, Title  } from "@/components/typography";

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
import { Colors } from "@/constants/Colors";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import TitleInfo from "@/components/ui/TitleInfo";
import { useLanguage } from "@/hooks/useLanguage";
import FrancaLogo from "@/assets/icons/franca.svg";
import BrasilLogo from "@/assets/icons/brasil.svg";
import MexicoLogo from "@/assets/icons/mexico.svg";
import ItaliaLogo from "@/assets/icons/italia.svg";
import EuaLogo from "@/assets/icons/eua.svg";
import PortugalLogo from "@/assets/icons/portugal.svg";
import RussianLogo from "@/assets/icons/russian.svg";
import SpanhaLogo from "@/assets/icons/spanha.svg"; WorldLogo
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
  const getFlagEmoji = (languageCode: string) => {
    const flags: Record<string,React.ReactNode > = {
      ptBR: <BrasilLogo width={20} height={20} />,
      ptPT: <PortugalLogo width={20} height={20} />,              
      en:   <EuaLogo width={20} height={20} />,
      es:   <SpanhaLogo width={20} height={20} />,
      it:   <ItaliaLogo width={20} height={20} />,
      fr:   <FrancaLogo width={20} height={20} />,
      ru:   <RussianLogo width={20} height={20} />,

    };
    return flags[languageCode] || "🌐";
  };

  return (
    <Pressable
      onPress={() => onSelect(code)}
      opacity={isDisabled ? 0.9 : 1}
      style={styles.languageItem}
    >
      <HStack alignItems="center" space="md">
        <Box style={styles.iconContainer}>
          <Text size="md">{getFlagEmoji(code)}</Text>
        </Box>
        <Text
          size="md"
          color={isDisabled ? "$gray600" : "$gray800"}
          fontFamily={isSelected ? "$Inter_600SemiBold" : "$Inter_400Regular"}
          flex={1}
        >
          {name}
        </Text>
        {isSelected && <Icon as={Check} size="lg" color={Colors.primaryDefault}  />}
      </HStack>
    </Pressable>
  );
};

const ConfigItem = ({
  title,
  icon: Icon,
  color = Colors.gray800,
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
        {Icon && (
          <Box style={styles.iconContainer}>
            <WorldLogo width={20} height={20} />
          </Box>
        )}
        <Paragraph
          color={color}
          flex={1}
        >
          {title}
        </Paragraph>
        {hasSwitch && (
          <Pressable
            onPress={handleSwitchPress}
            style={[
              styles.switchContainer,
              { backgroundColor: switchValue ? Colors.primaryDefault : Colors.gray200 },
            ]}
          >
            <View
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


export default function IdiomScreen() {
  const { t } = useTranslation();
  const {
    currentLanguage,
    changeLanguage,
    getSystemLanguage,
    isLoading: isLanguageLoading,
  } = useLanguage();

  const [isSwitchOn, setIsSwitchOn] = useState(false);

  const languages = [
    { label: t("language.ptBR"), code: "ptBR" },
    { label: t("language.ptPT"), code: "ptPT" },
    { label: t("language.en"), code: "en" },
    { label: t("language.es"), code: "es" },
    { label: t("language.it"), code: "it" },
    { label: t("language.fr"), code: "fr" },
    { label: t("Russo"), code: "ru" },
  ];

  const handleToggleSwitch = useCallback(
    async (value: boolean) => {
      setIsSwitchOn(value);

      if (value) {
        try {
          const systemLang = getSystemLanguage();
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
        <HeaderContainer title={t("language.title")} />
        <VStack gap="$4" mt="$2">
          <ConfigItem
            title={t("language.autoTranslate")}
            icon={Globe}
            hasSwitch
            switchValue={isSwitchOn}
            onToggle={handleToggleSwitch}
          />
          <Divider />
             <Title> {t("language.interfaceLanguage")}</Title>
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
    backgroundColor: "#ffffff",
    position: "absolute",
  },
});
