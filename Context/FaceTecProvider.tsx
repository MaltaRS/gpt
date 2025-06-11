import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import { FaceTecSDK } from "../FaceTec/SDKModule";
import { FaceTecConfig } from "../FaceTec/Config";

import LivenessCheckProcessor from "../FaceTec/LivenessCheckProcessor";

LivenessCheckProcessor;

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
        if (FaceTecSDK != null) {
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
        } else {
            setIsInitialized(false);
            setError("FaceTec SDK não está disponível");
            setIsLoading(false);
        }
    }, []);

    return (
        <FaceTecContext.Provider value={{ isInitialized, isLoading, error }}>
            {children}
        </FaceTecContext.Provider>
    );
};

export const useFaceTec = () => useContext(FaceTecContext);
