import { NativeModules } from "react-native";

const { FaceTecSDKModule } = NativeModules;

// This defines a type that includes the methods that exist in Native Android

// or iOS code. These methods must be able to be called from the React layer.

export interface FaceTecSessionResult {
    status: string;
    faceScan?: string;
    auditImages?: string[];
    sessionId?: string;
}

export interface FaceTecCancelReason {
    code: string;
    message: string;
}

interface FaceTecSDKModuleInterface {
    initialize: (
        deviceKeyIdentifier: string,

        publicFaceScanEncryptionKey: string,

        initializeCallback: (success: boolean, errorMessage: string) => void,
    ) => void;

    startLiveness: (sessionToken: string) => void;

    getAPIUserAgentString: () => Promise<string>;

    cancelFaceScan: () => void;

    onScanResultBlobReceived: (scanResultBlob: string) => void;

    enrollUser: (
        sessionToken: string,
        callback: (
            result: FaceTecSessionResult,
            reason: FaceTecCancelReason,
        ) => void,
    ) => void;

    authenticateUser: (
        sessionToken: string,
        callback: (
            result: FaceTecSessionResult,
            reason: FaceTecCancelReason,
        ) => void,
    ) => void;
}

// Ensure the module matches the expected type

export const FaceTecSDK: FaceTecSDKModuleInterface = {
    getAPIUserAgentString: async () => {
        return FaceTecSDKModule.getAPIUserAgentString();
    },

    startLiveness: (sessionToken: string) => {
        FaceTecSDKModule.startLiveness(sessionToken);
    },

    initialize: (
        deviceKeyIdentifier: string,

        publicFaceScanEncryptionKey: string,

        initializeCallback: (success: boolean, errorMessage: string) => void,
    ) => {
        if (FaceTecSDKModule != null) {
            FaceTecSDKModule.initialize(
                deviceKeyIdentifier,

                publicFaceScanEncryptionKey,

                initializeCallback,
            );
        }
    },

    cancelFaceScan: () => {
        FaceTecSDKModule.cancelFaceScan();
    },

    onScanResultBlobReceived: (scanResultBlob: string) => {
        FaceTecSDKModule.onScanResultBlobReceived(scanResultBlob);
    },

    enrollUser: (
        sessionToken: string,
        callback: (
            result: FaceTecSessionResult,
            reason: FaceTecCancelReason,
        ) => void,
    ) => {
        FaceTecSDKModule.enrollUser(sessionToken, callback);
    },

    authenticateUser: (
        sessionToken: string,
        callback: (
            result: FaceTecSessionResult,
            reason: FaceTecCancelReason,
        ) => void,
    ) => {
        FaceTecSDKModule.authenticateUser(sessionToken, callback);
    },
};

export default FaceTecSDK as FaceTecSDKModuleInterface;
