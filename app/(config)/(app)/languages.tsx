import { useState } from "react";

import { useTranslation } from "react-i18next";

import { getLocales } from "expo-localization";

import {
    VStack,
    HStack,
    Text,
    Switch,
    Pressable,
    Icon,
    FlatList,
    useToast,
    Toast,
    ToastTitle,
    ToastDescription,
} from "@/gluestackComponents";

import { Check } from "lucide-react-native";

import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import Row from "@/components/Row";
import { useLanguage } from "@/hooks/useLanguage";

const OtherInfoProfile = ({
    name,
    onSelect,
    isSelected,
    isDisabled,
}: {
    name: string;
    onSelect: (name: string) => void;
    isSelected: boolean;
    isDisabled?: boolean;
}) => (
    <Pressable onPress={() => onSelect(name)} opacity={isDisabled ? 0.9 : 1}>
        <VStack px="$1">
            <HStack justifyContent="space-between" alignItems="center" py="$3">
                <Text
                    fontSize={19}
                    fontWeight={isSelected ? "bold" : "normal"}
                    color={isDisabled ? "$gray400" : "$black"}
                >
                    {name}
                </Text>
                {isSelected && <Icon as={Check} size="xl" color="#007BFF" />}
            </HStack>
        </VStack>
    </Pressable>
);

const SwitchOption = ({
    title,
    value,
    onToggle,
    textSize,
    disabled,
}: {
    title: string;
    value: boolean;
    onToggle: () => void;
    textSize?: number;
    disabled?: boolean;
}) => (
    <VStack>
        <HStack
            justifyContent="space-between"
            alignItems="center"
            mt="$1"
            px="$1"
            pt="$3"
        >
            <Text fontSize={textSize || 17} color="$black">
                {title}
            </Text>
            <Switch
                disabled={disabled}
                value={value}
                onValueChange={onToggle}
                trackColor={{ false: "#ccc", true: "$primaryDefault" }}
                thumbColor={value ? "#fff" : "#f4f4f4"}
            />
        </HStack>
        <Row />
    </VStack>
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

    const handleToggleSwitch = async () => {
        const newValue = !isSwitchOn;
        setIsSwitchOn(newValue);

        if (newValue) {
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
                setIsSwitchOn(false); // Reverte o switch em caso de erro
            }
        }
    };

    const handleSelectLanguage = async (code: string) => {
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
    };

    return (
        <BaseContainer backgroundColor="$gray50">
            <VStack gap="$4" flex={1}>
                <HeaderContainer title={t("language.title")} />

                <VStack flex={1}>
                    <SwitchOption
                        title={t("language.autoTranslate")}
                        value={isSwitchOn}
                        onToggle={handleToggleSwitch}
                        textSize={18}
                        disabled={isLanguageLoading}
                    />

                    <Text
                        mt="$5"
                        fontSize={21}
                        fontFamily="$heading"
                        color="$black"
                    >
                        {t("language.interfaceLanguage")}
                    </Text>

                    <VStack
                        bgColor="#fff"
                        px="$4"
                        borderRadius="$xl"
                        elevation={2}
                        my="$3"
                        flex={1}
                    >
                        <FlatList
                            data={languages}
                            renderItem={({ item }: any) => (
                                <OtherInfoProfile
                                    name={item.label}
                                    onSelect={() =>
                                        handleSelectLanguage(item.code)
                                    }
                                    isSelected={currentLanguage === item.code}
                                    isDisabled={isLanguageLoading}
                                />
                            )}
                            keyExtractor={(item: any) => item.code}
                            showsVerticalScrollIndicator={false}
                        />
                    </VStack>
                </VStack>
            </VStack>
        </BaseContainer>
    );
}
