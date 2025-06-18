import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import { FaceTecSDK } from "../FaceTec/SDKModule";
import { FaceTecConfig } from "../FaceTec/Config";

interface FaceTecContextProps {
    isInitialized: boolean;
    isLoading: boolean;
    error: string | null;
}

const FaceTecContext = createContext<FaceTecContextProps>({
    isInitialized: false,
    isLoading: true,
    error: null,
});

export const FaceTecProvider = ({ children }: { children: ReactNode }) => {
    const [isInitialized, setIsInitialized] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Initialize the FaceTec SDK
        FaceTecSDK.initialize(
            FaceTecConfig.deviceKeyIdentifier,
            FaceTecConfig.publicFaceScanEncryptionKey,
            (success: boolean, errorMessage: string) => {
                if (success) {
                    setIsInitialized(true);
                    setError(null);
                } else {
                    setIsInitialized(false);
                    setError(errorMessage || "Erro ao inicializar FaceTec");
                }
                setIsLoading(false);
            },
        );
    }, []);

    return (
        <FaceTecContext.Provider
            value={{
                isInitialized,
                isLoading,
                error,
            }}
        >
            {children}
        </FaceTecContext.Provider>
    );
};

export const useFaceTec = () => useContext(FaceTecContext);
