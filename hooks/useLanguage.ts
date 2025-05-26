import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getLocales } from "expo-localization";
import { SecureStoreUnencrypted } from "@/utils/SecureStorage";
import { updateUserSettings } from "@/connection/settings/SettingsConnection";

const LANGUAGE_STORAGE_KEY = "app_language";

// Mapeia o idioma do sistema para os códigos do i18n
const mapLanguageCode = (locale: string | undefined): string => {
    if (!locale) return "en";
    switch (locale) {
        case "pt-BR":
            return "ptBR";
        case "pt-PT":
            return "ptPT";
        case "en":
        case "en-US":
            return "en";
        case "es":
        case "es-ES":
            return "es";
        case "it":
        case "it-IT":
            return "it";
        case "fr":
        case "fr-FR":
            return "fr";
        default:
            return "en";
    }
};

export const useLanguage = () => {
    const { i18n } = useTranslation();
    const [isLoading, setIsLoading] = useState(true);
    const [currentLanguage, setCurrentLanguage] = useState<string>("en");

    // Carrega a linguagem salva no dispositivo ou usa a do sistema
    const loadSavedLanguage = async () => {
        try {
            setIsLoading(true);

            // Tenta carregar a linguagem salva localmente
            const savedLanguage =
                SecureStoreUnencrypted.getItem(LANGUAGE_STORAGE_KEY);

            let languageToUse: string;

            if (savedLanguage) {
                // Se existe uma linguagem salva, usa ela
                languageToUse = savedLanguage;
            } else {
                // Se não existe, usa a linguagem do sistema
                const systemLanguage = mapLanguageCode(
                    getLocales()[0]?.languageTag,
                );
                languageToUse = systemLanguage;

                // Salva a linguagem do sistema como padrão
                SecureStoreUnencrypted.saveItem(
                    LANGUAGE_STORAGE_KEY,
                    systemLanguage,
                );
            }

            // Aplica a linguagem no i18n
            await i18n.changeLanguage(languageToUse);
            setCurrentLanguage(languageToUse);
        } catch (error) {
            console.error("Erro ao carregar linguagem:", error);
            // Em caso de erro, usa inglês como fallback
            await i18n.changeLanguage("en");
            setCurrentLanguage("en");
        } finally {
            setIsLoading(false);
        }
    };

    // Altera a linguagem e salva localmente
    const changeLanguage = async (languageCode: string) => {
        try {
            setIsLoading(true);

            // Altera no i18n
            await i18n.changeLanguage(languageCode);

            // Salva localmente
            SecureStoreUnencrypted.saveItem(LANGUAGE_STORAGE_KEY, languageCode);

            // Atualiza o estado
            setCurrentLanguage(languageCode);

            // Tenta sincronizar com o servidor (opcional, não bloqueia se falhar)
            try {
                await updateUserSettings({ language: languageCode });
            } catch (serverError) {
                console.warn(
                    "Erro ao sincronizar linguagem com servidor:",
                    serverError,
                );
                // Não propaga o erro, pois a linguagem já foi alterada localmente
            }
        } catch (error) {
            console.error("Erro ao alterar linguagem:", error);
            throw error;
        } finally {
            setIsLoading(false);
        }
    };

    // Obtém a linguagem do sistema
    const getSystemLanguage = () => {
        return mapLanguageCode(getLocales()[0]?.languageTag);
    };

    // Carrega a linguagem na inicialização
    useEffect(() => {
        loadSavedLanguage();
    }, []);

    return {
        currentLanguage,
        isLoading,
        changeLanguage,
        getSystemLanguage,
        loadSavedLanguage,
    };
};
