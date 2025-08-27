import { useMemo } from 'react';

interface ConversationData {
    needReply: boolean;
    isCreator: boolean;
    totalAnswers: number;
    answersCount: number;
    messages: Array<{
        id: string;
        senderId: number;
        deliveredAt: string | null;
        createdAt: string;
    }>;
}

interface User {
    id: number;
    type: 'REGULAR' | 'PROFESSIONAL';
}

/**
 * Hook para detectar se uma resposta é obrigatória e requer verificação FaceTec
 * 
 * Regras de negócio:
 * 1. Resposta obrigatória: Primeira resposta a uma mensagem paga (needReply = true)
 * 2. Réplicas: As 3 próximas respostas são gratuitas e NÃO obrigatórias
 * 3. Apenas usuários PROFESSIONAL podem receber mensagens pagas
 * 4. FaceTec é obrigatório APENAS na primeira resposta obrigatória
 */
export const useObligatoryReplyDetection = (
    conversationData: ConversationData | null,
    user: User | null
) => {
    const analysis = useMemo(() => {
        if (!conversationData || !user) {
            return {
                isObligatoryReply: false,
                requiresFaceTec: false,
                replyType: 'none' as const,
                reason: 'Dados insuficientes'
            };
        }

        const {
            needReply,
            isCreator,
            totalAnswers,
            answersCount,
            messages
        } = conversationData;

        // Se o usuário é o criador da conversa (quem enviou a mensagem paga)
        if (isCreator) {
            return {
                isObligatoryReply: false,
                requiresFaceTec: false,
                replyType: 'creator_message' as const,
                reason: 'Usuário é o criador da conversa'
            };
        }

        // Se não há necessidade de resposta, não é obrigatória
        if (!needReply) {
            // Verificar se é uma réplica gratuita (totalAnswers > 0 mas < 3)
            if (totalAnswers > 0 && totalAnswers < 3) {
                return {
                    isObligatoryReply: false,
                    requiresFaceTec: false,
                    replyType: 'free_reply' as const,
                    reason: `Réplica gratuita ${totalAnswers}/3`
                };
            }

            return {
                isObligatoryReply: false,
                requiresFaceTec: false,
                replyType: 'regular_message' as const,
                reason: 'Não há necessidade de resposta obrigatória'
            };
        }

        // Se needReply = true, é a primeira resposta obrigatória
        if (needReply && totalAnswers === 0) {
            return {
                isObligatoryReply: true,
                requiresFaceTec: true,
                replyType: 'obligatory_first_reply' as const,
                reason: 'Primeira resposta obrigatória a mensagem paga'
            };
        }

        // Caso edge: needReply = true mas já respondeu antes (não deveria acontecer)
        if (needReply && totalAnswers > 0) {
            return {
                isObligatoryReply: false,
                requiresFaceTec: false,
                replyType: 'inconsistent_state' as const,
                reason: 'Estado inconsistente: needReply=true mas já respondeu'
            };
        }

        return {
            isObligatoryReply: false,
            requiresFaceTec: false,
            replyType: 'unknown' as const,
            reason: 'Estado não identificado'
        };
    }, [conversationData, user]);

    return analysis;
};

/**
 * Hook para verificar se o usuário pode enviar mensagens
 */
export const useCanSendMessage = (
    conversationData: ConversationData | null,
    user: User | null
) => {
    return useMemo(() => {
        if (!conversationData || !user) {
            return {
                canSend: false,
                reason: 'Dados insuficientes'
            };
        }

        const { answersCount, isCreator } = conversationData;

        // Criador sempre pode enviar (durante apresentação)
        if (isCreator) {
            return {
                canSend: true,
                reason: 'Usuário é o criador'
            };
        }

        // Receptor pode enviar se tem respostas disponíveis
        if (answersCount > 0) {
            return {
                canSend: true,
                reason: `${answersCount} resposta(s) disponível(is)`
            };
        }

        return {
            canSend: false,
            reason: 'Sem respostas disponíveis'
        };
    }, [conversationData, user]);
};

/**
 * Tipos para facilitar o uso
 */
export type ReplyType = 
    | 'none'
    | 'creator_message'
    | 'free_reply'
    | 'regular_message'
    | 'obligatory_first_reply'
    | 'inconsistent_state'
    | 'unknown';

export type ObligatoryReplyAnalysis = {
    isObligatoryReply: boolean;
    requiresFaceTec: boolean;
    replyType: ReplyType;
    reason: string;
};

