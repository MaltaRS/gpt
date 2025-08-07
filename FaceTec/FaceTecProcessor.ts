import {
    NativeEventEmitter,
    NativeModules,
    EmitterSubscription,
} from "react-native";

import { FaceTecConfig } from "./Config";
import api from "../utils/api";

const { FaceTecSDKModule } = NativeModules;
const nativeEmitter = new NativeEventEmitter(FaceTecSDKModule);

type OperationType = "enroll" | "verify" | "liveness";
export type OnCompleteCallback = (result: {
    success: boolean;
    verified?: boolean;
    error?: string;
}) => void;

class FaceTecProcessor {
    private onComplete?: OnCompleteCallback;
    private listener?: EmitterSubscription;
    private currentOperation?: OperationType;

    constructor() {
        this.handleSessionDataToProcess =
            this.handleSessionDataToProcess.bind(this);
    }

    public start(operation: OperationType, callback: OnCompleteCallback) {
        this.currentOperation = operation;
        this.onComplete = callback;
        // Remove previous listener if it exists to prevent duplicates
        this.stopListening();
        this.listener = nativeEmitter.addListener(
            "onProcessSession",
            this.handleSessionDataToProcess,
        );
    }

    private stopListening() {
        if (this.listener) {
            this.listener.remove();
            this.listener = undefined;
        }
    }

    async handleSessionDataToProcess(params: {
        status: string;
        auditTrailCompressedBase64: string;
        lowQualityAuditTrailCompressedBase64?: string;
        faceScanBase64: string;
        sessionId: string;
        ftUserAgentString: string;
    }) {
        const {
            status,
            auditTrailCompressedBase64,
            lowQualityAuditTrailCompressedBase64,
            faceScanBase64,
            ftUserAgentString,
        } = params;

        // Ensure we stop listening and clean up, regardless of the outcome.
        this.stopListening();

        if (status !== "sessionCompletedSuccessfully") {
            FaceTecSDKModule.cancelFaceScan();
            if (this.onComplete) {
                this.onComplete({
                    success: false,
                    error: "Usuário cancelou ou o tempo expirou",
                });
            }
            return;
        }

        const parameters = {
            faceScanBase64: faceScanBase64,
            auditTrailBase64: auditTrailCompressedBase64,
            lowQualityAuditTrailImage: lowQualityAuditTrailCompressedBase64,
        };

        // This will be 'enroll', 'verify', or 'liveness'
        const endpoint = `/facetec/${this.currentOperation}`;

        try {
            const response = await api.post(endpoint, parameters, {
                headers: {
                    "X-Device-Key": FaceTecConfig.deviceKeyIdentifier,
                    "X-User-Agent": ftUserAgentString,
                    "Content-Type": "application/json",
                },
            });

            console.log("response", response.data);

            console.log("onComplete", this.onComplete);

            if (response.data.success && response.data.scanResultBlob) {
                // On success, pass the blob to the SDK to trigger the next step in the native UI.
                FaceTecSDKModule.onScanResultBlobReceived(
                    response.data.scanResultBlob,
                );

                if (this.onComplete) {
                    this.onComplete({
                        success: true,
                        verified: response.data.verified,
                    });
                }
            } else {
                // If success is false or the blob is missing, cancel the native UI.
                FaceTecSDKModule.cancelFaceScan();
                if (this.onComplete) {
                    this.onComplete({
                        success: false,
                        verified: false,
                        error:
                            response.data.error ||
                            `${this.currentOperation} failed`,
                    });
                }
            }
        } catch (error) {
            // On API failure, cancel the native UI.
            FaceTecSDKModule.cancelFaceScan();
            console.error(
                `Error issuing request to the API for ${this.currentOperation}: `,
                error,
            );
            if (this.onComplete) {
                this.onComplete({
                    success: false,
                    verified: false,
                    error: "API request failed",
                });
            }
        }
    }
}

export default new FaceTecProcessor();
