import { NativeEventEmitter, NativeModules } from "react-native";
import { FaceTecConfig } from "./Config";
import api from "../utils/api";

const { FaceTecSDKModule } = NativeModules;
const nativeEmitter = new NativeEventEmitter(FaceTecSDKModule);

class VerificationProcessor {
    private success: boolean = false;
    private onComplete?: (result: {
        success: boolean;
        verified?: boolean;
        error?: string;
    }) => void;

    constructor() {
        this.handleSessionDataToProcess =
            this.handleSessionDataToProcess.bind(this);
        nativeEmitter.addListener(
            "onProcessSession",
            this.handleSessionDataToProcess,
        );
    }

    public setOnComplete(
        callback: (result: {
            success: boolean;
            verified?: boolean;
            error?: string;
        }) => void,
    ) {
        this.onComplete = callback;
    }

    async handleSessionDataToProcess(params: {
        status: string;
        auditTrailCompressedBase64: string;
        faceScanBase64: string;
        sessionId: string;
        ftUserAgentString: string;
    }) {
        const {
            status,
            auditTrailCompressedBase64,
            faceScanBase64,
            sessionId,
            ftUserAgentString,
        } = params;

        try {
            await this.processSession(
                status,
                auditTrailCompressedBase64,
                faceScanBase64,
                sessionId,
                ftUserAgentString,
            );
        } catch (error) {
            console.error("Error processing session: ", error);
            if (this.onComplete) {
                this.onComplete({
                    success: false,
                    error: "Error processing session",
                });
            }
        }
    }

    async processSession(
        status: string,
        auditTrailCompressedBase64: string,
        faceScanBase64: string,
        sessionId: string,
        ftUserAgentString: string,
    ) {
        if (status !== "sessionCompletedSuccessfully") {
            FaceTecSDKModule.cancelFaceScan();
            if (this.onComplete) {
                this.onComplete({
                    success: false,
                    error: "User cancelled or timed out",
                });
            }
            return;
        }

        const parameters = {
            faceScanBase64: faceScanBase64,
            auditTrailBase64: auditTrailCompressedBase64,
        };

        try {
            const response = await api.post("/facetec/verify", parameters, {
                headers: {
                    "X-Device-Key": FaceTecConfig.deviceKeyIdentifier,
                    "X-User-Agent": ftUserAgentString,
                    "Content-Type": "application/json",
                },
            });

            if (response.data.result === "SUCCESS") {
                this.success = true;
                if (this.onComplete) {
                    this.onComplete({
                        success: true,
                        verified: response.data.verified,
                    });
                }
            } else {
                if (this.onComplete) {
                    this.onComplete({
                        success: false,
                        verified: false,
                        error: "Verification failed",
                    });
                }
            }
        } catch (error) {
            console.error("Error issuing request to the API: ", error);
            if (this.onComplete) {
                this.onComplete({
                    success: false,
                    verified: false,
                    error: "API request failed",
                });
            }
        }
    }

    public isSuccess(): boolean {
        return this.success;
    }
}

export default new VerificationProcessor();
