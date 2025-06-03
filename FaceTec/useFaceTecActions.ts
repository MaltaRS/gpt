import { useFaceTec } from "@/Context/FaceTecProvider";
import { FaceTecSDK } from "./SDKModule";
import { FaceTecConfig } from "./Config";

export function useFaceTecActions() {
    const { isInitialized, isLoading, error } = useFaceTec();

    // Obtém o session token da API FaceTec
    const getSessionToken = async (): Promise<string> => {
        const userAgent = await FaceTecSDK.getAPIUserAgentString();
        const xUserAgent = await FaceTecSDK.getAPIUserAgentString();
        const endpoint = `${FaceTecConfig.baseURL}/session-token`;

        return new Promise((resolve, reject) => {
            try {
                const xhr = new XMLHttpRequest();
                xhr.open("GET", endpoint);
                xhr.setRequestHeader(
                    "X-Device-Key",
                    FaceTecConfig.deviceKeyIdentifier,
                );
                xhr.setRequestHeader("User-Agent", userAgent);
                xhr.setRequestHeader("X-User-Agent", xUserAgent);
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
                        } catch (error) {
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
            } catch (error) {
                reject(
                    new Error(
                        "Could not fetch session token. Check to make sure your device key is correct.",
                    ),
                );
            }
        });
    };

    // Inicia o liveness
    const startLiveness = async () => {
        const sessionToken = await getSessionToken();
        if (!sessionToken) throw new Error("Session token is undefined.");
        FaceTecSDK.startLiveness(sessionToken);
    };

    // Cancela o scan
    const cancelFaceScan = () => {
        FaceTecSDK.cancelFaceScan();
    };

    // Obtém o user agent
    const getAPIUserAgentString = async () => {
        return FaceTecSDK.getAPIUserAgentString();
    };

    return {
        isInitialized,
        isLoading,
        error,
        getSessionToken,
        startLiveness,
        cancelFaceScan,
        getAPIUserAgentString,
    };
}
