import React, { createContext, useContext, ReactNode } from "react";
import { useLanguage } from "@/hooks/useLanguage";

interface LanguageContextType {
    currentLanguage: string;
    isLoading: boolean;
    changeLanguage: (languageCode: string) => Promise<void>;
    getSystemLanguage: () => string;
    loadSavedLanguage: () => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

interface LanguageProviderProps {
    children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
    const languageHook = useLanguage();

    return (
        <LanguageContext.Provider value={languageHook}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguageContext = () => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error("useLanguageContext must be used within a LanguageProvider");
    }
    return context;
}; 