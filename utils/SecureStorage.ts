import { MMKV } from "react-native-mmkv";

export class SecureStoreEncrypted {
    private static storage = new MMKV({
        id: "secure_encrypted_storage",
        encryptionKey:
            process.env.EXPO_PUBLIC_SECURE_STORAGE_KEY || "secure_storage_key",
    });

    static saveItem(key: string, value: string): void {
        try {
            this.storage.set(key, value);
        } catch (error) {
            console.error(
                `Erro ao salvar ${key} no MMKV (criptografado):`,
                error,
            );
        }
    }

    static getItem(key: string): string | null {
        try {
            return this.storage.getString(key) || null;
        } catch (error) {
            console.error(
                `Erro ao obter ${key} do MMKV (criptografado):`,
                error,
            );
            return null;
        }
    }

    static deleteItem(key: string): void {
        try {
            this.storage.delete(key);
        } catch (error) {
            console.error(
                `Erro ao deletar ${key} do MMKV (criptografado):`,
                error,
            );
        }
    }
}

export class SecureStoreUnencrypted {
    private static storage = new MMKV();

    static saveItem(key: string, value: string): void {
        try {
            this.storage.set(key, value);
        } catch (error) {
            console.error(
                `Erro ao salvar ${key} no MMKV (não criptografado):`,
                error,
            );
        }
    }

    static getItem(key: string): string | null {
        try {
            return this.storage.getString(key) || null;
        } catch (error) {
            console.error(
                `Erro ao obter ${key} do MMKV (não criptografado):`,
                error,
            );
            return null;
        }
    }

    static deleteItem(key: string): void {
        try {
            this.storage.delete(key);
        } catch (error) {
            console.error(
                `Erro ao deletar ${key} do MMKV (não criptografado):`,
                error,
            );
        }
    }

    static getNumber(key: string): number {
        try {
            return this.storage.getNumber(key) || 0;
        } catch (error) {
            console.error(
                `Erro ao obter número ${key} do MMKV (não criptografado):`,
                error,
            );
            return 0;
        }
    }

    static setNumber(key: string, value: number): void {
        try {
            this.storage.set(key, value);
        } catch (error) {
            console.error(
                `Erro ao salvar número ${key} no MMKV (não criptografado):`,
                error,
            );
        }
    }
}
