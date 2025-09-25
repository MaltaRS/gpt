import { useCallback } from "react";
import { createAudioPlayer } from "expo-audio";

// Importar o arquivo de áudio diretamente (resolve em tempo de compilação)
const mensagemAudio = require("../assets/audio/mensagem.mp3");

export const useAudioPlayerHook = () => {
    const playMessageAudio = useCallback(async () => {
        try {
            // Criar um player temporário para tocar o arquivo de mensagem
            const tempPlayer = createAudioPlayer(mensagemAudio);
            await tempPlayer.play();
        } catch (error) {
            console.error("Erro ao tocar áudio da mensagem:", error);
        }
    }, []);

    return { playMessageAudio };
};
