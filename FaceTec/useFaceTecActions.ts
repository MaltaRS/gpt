import { useFaceTec } from "@/Context/FaceTecProvider";
import { FaceTecSDK } from "./SDKModule";
import { FaceTecConfig } from "./Config";
import FaceTecProcessor, { OnCompleteCallback } from "./FaceTecProcessor";

export function useFaceTecActions() {
    const { isInitialized, isLoading, error } = useFaceTec();

    // Obtém o session token da API FaceTec
    const getSessionToken = async (): Promise<string> => {
        const userAgent = await FaceTecSDK.getAPIUserAgentString();
        const endpoint = `${FaceTecConfig.baseURL}/session-token`;

        return new Promise((resolve, reject) => {
            try {
                const xhr = new XMLHttpRequest();
                xhr.open("GET", endpoint);
                xhr.setRequestHeader(
                    "X-Device-Key",
                    FaceTecConfig.deviceKeyIdentifier,
                );
                // The User-Agent header is automatically set by the browser and cannot be set programmatically.
                // The X-User-Agent header is a custom header used by FaceTec.
                xhr.setRequestHeader("X-User-Agent", userAgent);
                xhr.onreadystatechange = function () {
                    if (this.readyState === XMLHttpRequest.DONE) {
                        try {
                            const response = JSON.parse(xhr.responseText);
                            if (
                                response.sessionToken &&
                                typeof response.sessionToken === "string"
                            ) {
                                resolve(response.sessionToken);
                            } else {
                                reject(
                                    new Error("Session token is not valid."),
                                );
                            }
                        } catch (e) {
                            xhr.abort();
                            reject(new Error("Error parsing response JSON"));
                        }
                    }
                };
                xhr.onerror = function () {
                    xhr.abort();
                    reject(new Error("Network error occurred."));
                };
                xhr.send();
            } catch (e) {
                reject(
                    new Error(
                        "Could not fetch session token. Check to make sure your device key is correct.",
                    ),
                );
            }
        });
    };

    const startEnrollment = async (onComplete: OnCompleteCallback) => {
        const sessionToken = await getSessionToken();
        if (!sessionToken) throw new Error("Session token is undefined.");

        FaceTecProcessor.start("enroll", onComplete);
        FaceTecSDK.startLiveness(sessionToken);
    };

    const startVerification = async (onComplete: OnCompleteCallback) => {
        const sessionToken = await getSessionToken();
        if (!sessionToken) throw new Error("Session token is undefined.");

        FaceTecProcessor.start("verify", onComplete);
        FaceTecSDK.startLiveness(sessionToken);
    };

    const startLivenessCheck = async (onComplete: OnCompleteCallback) => {
        const sessionToken = await getSessionToken();
        if (!sessionToken) throw new Error("Session token is undefined.");

        FaceTecProcessor.start("liveness", onComplete);
        FaceTecSDK.startLiveness(sessionToken);
    };

    const cancelFaceScan = () => {
        FaceTecSDK.cancelFaceScan();
    };

    const getAPIUserAgentString = async () => {
        return FaceTecSDK.getAPIUserAgentString();
    };

    return {
        isInitialized,
        isLoading,
        error,
        getSessionToken,
        startEnrollment,
        startVerification,
        startLivenessCheck,
        cancelFaceScan,
        getAPIUserAgentString,
    };
}
