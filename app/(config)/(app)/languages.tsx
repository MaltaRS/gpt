import { useState, useCallback } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import {
    VStack,
    HStack,
    Text,
    Pressable,
    Icon,
    useToast,
    Toast,
    ToastTitle,
    ToastDescription,
    Box as GlueBox,
    Divider,
} from "@/gluestackComponents";

import { Check, Globe } from "lucide-react-native";
import { Colors } from "@/constants/Colors";

import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import { useLanguage } from "@/hooks/useLanguage";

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
        const flags = {
            ptBR: "🇧🇷",
            ptPT: "🇵🇹", 
            en: "🇺🇸",
            es: "🇪🇸",
            it: "🇮🇹",
            fr: "🇫🇷",
        };
        return flags[languageCode] || "🌐";
    };

    return (
        <Pressable onPress={() => onSelect(code)} opacity={isDisabled ? 0.9 : 1} style={styles.languageItem}>
            <HStack alignItems="center" space="md">
                <GlueBox style={styles.iconContainer}>
                    <Text fontSize={16}>
                        {getFlagEmoji(code)}
                    </Text>
                </GlueBox>
                <Text
                    fontSize={16}
                    fontFamily="$Inter_400Regular"
                    color={isDisabled ? "$gray500" : "$gray800"}
                    fontWeight={isSelected ? "bold" : "normal"}
                    flex={1}
                >
                    {name}
                </Text>
                {isSelected && <Icon as={Check} size="lg" color="#00a8ff" />}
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
                    <GlueBox style={styles.iconContainer}>
                        <Icon size={18} color={color} />
                    </GlueBox>
                )}
                <Text
                    fontSize={16}
                    color={color}
                    fontFamily="$Inter_400Regular"
                    flex={1}
                >
                    {title}
                </Text>
                {hasSwitch && (
                    <Pressable
                        onPress={handleSwitchPress}
                        style={[
                            styles.switchContainer,
                            { backgroundColor: switchValue ? "#00a8ff" : "#CCCCCC" }
                        ]}
                    >
                        <View
                            style={[
                                styles.switchThumb,
                                { transform: [{ translateX: switchValue ? 16 : 2 }] }
                            ]}
                        />
                    </Pressable>
                )}
            </HStack>
        </Pressable>
    );
};

const SectionTitle = ({ title }: { title: string }) => (
    <HStack alignItems="center" space="md" my="$3" px="$2">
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

export default function IdiomScreen() {
    const toast = useToast();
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
    ];

    const handleToggleSwitch = useCallback(async (value: boolean) => {
        setIsSwitchOn(value);

        if (value) {
            try {
                const systemLang = getSystemLanguage();
                await changeLanguage(systemLang);

                toast.show({
                    placement: "bottom",
                    duration: 1500,
                    render: ({ id }) => (
                        <Toast
                            nativeID={"toast-" + id}
                            action="success"
                            variant="solid"
                        >
                            <VStack space="xs">
                                <ToastTitle>
                                    {t("language.autoActivatedTitle")}
                                </ToastTitle>
                                <ToastDescription>
                                    {t("language.autoActivatedDescription")}
                                </ToastDescription>
                            </VStack>
                        </Toast>
                    ),
                });
            } catch (error) {
                console.error("Erro ao ativar idioma automático:", error);
                setIsSwitchOn(false);
            }
        }
    }, [changeLanguage, getSystemLanguage, toast, t]);

    const handleSelectLanguage = useCallback(async (code: string) => {
        try {
            await changeLanguage(code);
            setIsSwitchOn(false);

            toast.show({
                placement: "bottom",
                duration: 1500,
                render: ({ id }) => (
                    <Toast
                        nativeID={"toast-" + id}
                        action="success"
                        variant="solid"
                    >
                        <VStack space="xs">
                            <ToastTitle>
                                {t("language.changedTitle")}
                            </ToastTitle>
                            <ToastDescription>
                                {t("language.changedDescription")}
                            </ToastDescription>
                        </VStack>
                    </Toast>
                ),
            });
        } catch (error) {
            console.error("Erro ao trocar idioma:", error);
            toast.show({
                placement: "bottom",
                duration: 2000,
                render: ({ id }) => (
                    <Toast
                        nativeID={"toast-" + id}
                        action="error"
                        variant="solid"
                    >
                        <VStack space="xs">
                            <ToastTitle>{t("language.errorTitle")}</ToastTitle>
                            <ToastDescription>
                                {t("language.errorDescription")}
                            </ToastDescription>
                        </VStack>
                    </Toast>
                ),
            });
        }
    }, [changeLanguage, toast, t]);

    return (
        <BaseContainer>
            <VStack flex={1}>
                <HeaderContainer title={t("language.title")} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    <GlueBox px="$1" py="$4">
                        <VStack space="xs">
                            <ConfigItem
                                title={t("language.autoTranslate")}
                                icon={Globe}
                                hasSwitch={true}
                                switchValue={isSwitchOn}
                                onToggle={handleToggleSwitch}
                            />
                        </VStack>
                    </GlueBox>
                    
                    <Divider bg="#F0F0F0" h={1} />

                    <GlueBox px="$1" py="$1">
                        <SectionTitle title={t("language.interfaceLanguage")} />
                        
                        <VStack space="xs">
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
                    </GlueBox>
                </ScrollView>
            </VStack>
        </BaseContainer>
    );
}

const styles = StyleSheet.create({
    configItem: {
        paddingVertical: 12,
    },
    languageItem: {
        paddingVertical: 12,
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
        backgroundColor: '#FFFFFF',
        position: 'absolute',
    },
});
