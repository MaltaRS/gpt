import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

import {
    FaceTecSDK,
    FaceTecSessionResult,
    FaceTecCancelReason,
} from "../FaceTec/SDKModule";
import { FaceTecConfig } from "../FaceTec/Config";
import api from "../utils/api";

import EnrollmentProcessor from "../FaceTec/EnrollmentProcessor";
import VerificationProcessor from "../FaceTec/VerificationProcessor";
import LivenessCheckProcessor from "../FaceTec/LivenessCheckProcessor";

LivenessCheckProcessor;

interface FaceTecContextProps {
    isInitialized: boolean;
    isLoading: boolean;
    error: string | null;
    startEnrollment: (
        onComplete: (result: { success: boolean; error?: string }) => void,
    ) => void;
    startVerification: (
        onComplete: (result: {
            success: boolean;
            verified?: boolean;
            error?: string;
        }) => void,
    ) => void;
}

const FaceTecContext = createContext<FaceTecContextProps>({
    isInitialized: false,
    isLoading: true,
    error: null,
    startEnrollment: () => {},
    startVerification: () => {},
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

    const getSessionTokenAndStart = async (
        processor: (sessionToken: string) => void,
    ) => {
        setIsLoading(true);
        try {
            const response = await api.get("/facetec/session-token");
            const sessionToken = response.data.sessionToken;
            if (sessionToken) {
                processor(sessionToken);
            } else {
                setError("Falha ao obter o token de sessão.");
            }
        } catch (e) {
            setError("Erro de rede ao obter o token de sessão.");
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const startEnrollment = (
        onComplete: (result: { success: boolean; error?: string }) => void,
    ) => {
        getSessionTokenAndStart((sessionToken) => {
            EnrollmentProcessor.setOnComplete(onComplete);
            FaceTecSDK.enrollUser(
                sessionToken,
                (result: FaceTecSessionResult, reason: FaceTecCancelReason) => {
                    if (result.status !== "sessionCompletedSuccessfully") {
                        console.log(
                            "User cancelled or session timed out.",
                            reason,
                        );
                    }
                },
            );
        });
    };

    const startVerification = (
        onComplete: (result: {
            success: boolean;
            verified?: boolean;
            error?: string;
        }) => void,
    ) => {
        getSessionTokenAndStart((sessionToken) => {
            VerificationProcessor.setOnComplete(onComplete);
            FaceTecSDK.authenticateUser(
                sessionToken,
                (result: FaceTecSessionResult, reason: FaceTecCancelReason) => {
                    if (result.status !== "sessionCompletedSuccessfully") {
                        console.log(
                            "User cancelled or session timed out.",
                            reason,
                        );
                    }
                },
            );
        });
    };

    return (
        <FaceTecContext.Provider
            value={{
                isInitialized,
                isLoading,
                error,
                startEnrollment,
                startVerification,
            }}
        >
            {children}
        </FaceTecContext.Provider>
    );
};

export const useFaceTec = () => useContext(FaceTecContext);
