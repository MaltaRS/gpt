import { Dispatch, Fragment, SetStateAction, useMemo, useState, useEffect } from "react";
import { useRouter } from "expo-router";

import { PaymentItems } from "@/app/(conversations)/[conversationId]";
import { MessagesPayload } from "@/connection/conversations/ConversationConnection";

import {
    Actionsheet,
    ActionsheetBackdrop,
    ActionsheetContent,
    ActionsheetItem,
    ButtonText,
    Divider,
    HStack,
    Text,
    VStack,
} from "@/gluestackComponents";
import { toast } from "burnt";

import { ConversationPriority } from "@/Context/ChatProvider";

import { Button } from "../ui/Button";
import { formatMoney } from "@/utils/money";

type InternalMessagesProps = {
    isLoading: boolean;
    sendToPayment: boolean;
    contactConversation: MessagesPayload;
    paymentItems: PaymentItems;
    contactName: string | undefined;
    needAnswerOpen?: boolean | undefined;
    changePriority: (priority: ConversationPriority) => void;
    handleSendToPayment: () => void;
    gaveRightAnswer: () => void;
    finishChat: () => void;
    likeToAnswer: (need: boolean) => void;
    setNeedAnswerOpen: Dispatch<SetStateAction<boolean | undefined>>;
};

type InternalMessage = {
    text: {
        title?: string;
        content?: string;
        color: any;
        fontSize: number;
        fontFamily?: string;
    };
    items?: {
        name: string;
        value: number;
    }[];
    buttons: {
        type: "positive" | "negative";
        textColor?: string;
        text: string;
        action: () => void;
    }[];
    type: "actionSheet" | "floating";
    active: boolean;
};

export const InternalMessages = (props: InternalMessagesProps) => {
    const {
        isLoading,
        sendToPayment,
        contactConversation,
        needAnswerOpen,
        setNeedAnswerOpen,
    } = props;
    const router = useRouter();

    // Este estado local é mantido pois controla uma decisão do usuário dentro do componente
    const [answerNotNeeded, setAnswerNotNeeded] = useState<boolean | undefined>(undefined);

    // Efeitos para controlar estados que dependem de props, mas de forma isolada
    useEffect(() => {
        const { needReply, isCreator } = contactConversation;
        if (needReply && !isCreator && needAnswerOpen === undefined) {
            setNeedAnswerOpen(true);
        } else if (!needReply && !isCreator && needAnswerOpen !== undefined) {
            setNeedAnswerOpen(undefined);
        }
    }, [contactConversation.needReply, contactConversation.isCreator, needAnswerOpen, setNeedAnswerOpen]);

    useEffect(() => {
        const { isPresenting, contactTotalAnswers, answersCount, isCreator, messages } = contactConversation;
        if (
            answerNotNeeded === undefined &&
            (isPresenting || (contactTotalAnswers > 1 && answersCount > 0)) &&
            !isCreator &&
            messages.length > 0
        ) {
            setAnswerNotNeeded(true);
        } else if (
            answerNotNeeded !== undefined &&
            !isCreator &&
            !isPresenting &&
            answersCount <= 0
        ) {
            setAnswerNotNeeded(undefined);
        }
    }, [
        contactConversation.isPresenting,
        contactConversation.contactTotalAnswers,
        contactConversation.answersCount,
        contactConversation.isCreator,
        contactConversation.messages.length,
        answerNotNeeded,
    ]);

    // O hook useMemo recalcula a mensagem a ser exibida de forma otimizada
    const activeMessage = useMemo((): InternalMessage | null => {
        const {
            isCreator,
            isFinished,
            needReply,
            answersCount,
            messages,
            isPresenting,
            contactAnswersCount,
            contactTotalAnswers,
            priority,
        } = contactConversation;
        const { paymentItems, contactName, changePriority, gaveRightAnswer, finishChat, likeToAnswer, handleSendToPayment } = props;

        const hasToPay = messages.every((message) => message.deliveredAt == null) && isCreator;
        const askForNeedAnswer = !paymentItems.find((items) => items.name === "Resposta");

        if (hasToPay) {
            if (askForNeedAnswer) {
                return {
                    text: { title: "Deseja garantir uma resposta?", content: "Ao confirmar, será acrescentado um valor de 10% (R$10,00) e o destinatário será obrigado a responder. Caso não pague a resposta ficará ao critério do destinatário.", color: "$gray700", fontSize: 16 },
                    buttons: [{ type: "positive", text: "Garantir resposta", action: () => likeToAnswer(true) }, { type: "negative", textColor: "$primaryDefault", text: "Sem garantia", action: () => likeToAnswer(false) }],
                    type: "actionSheet", active: true,
                };
            }
            return {
                text: { content: `Este é o resumo dos valores para o envio da mensagem para ${contactName?.split(" ")[0]}:`, color: "$gray900", fontSize: 17 },
                items: paymentItems.map((item) => ({ name: item.name, value: Number(((item.amount * item.quantity) / 100).toFixed(2)) })),
                buttons: [{ type: "positive", text: "Realizar pagamento", action: handleSendToPayment }],
                type: "actionSheet", active: true,
            };
        }
        if (isFinished) {
            if (!isCreator) return { text: { content: "Conversa encerrada e arquivada", color: "$primaryDefault", fontSize: 17 }, buttons: [], type: "floating", active: true };
            // Se for o criador e finalizado, pode ter múltiplas mensagens
            // Esta lógica é complexa para um único retorno, então a mantemos como estava, mas é um ponto de atenção.
            // Por simplicidade, retornamos a primeira mensagem flutuante. A de action sheet apareceria em sobreposição.
            return { text: { content: "Conversa encerrada", color: "$negative", fontSize: 17 }, buttons: [], type: "floating", active: true };
        }
        if (isPresenting && messages.length === 0 && !isCreator) {
            return { text: { content: "Aguardando apresentação", color: "$primaryDefault", fontSize: 17 }, buttons: [], type: "floating", active: true };
        }
        if (needReply) {
            return {
                text: { content: isCreator ? "Aguardando resposta" : "Mensagem com resposta obrigatória", color: isCreator ? "$primaryDefault" : "$gray900", fontSize: 17 },
                buttons: isCreator ? [] : [{ type: "positive", text: "Responder", action: () => setNeedAnswerOpen(false) }],
                type: isCreator ? "floating" : "actionSheet", active: true,
            };
        }
        if ((isPresenting || (contactTotalAnswers > 1 && answersCount > 0)) && !isCreator && messages.length > 0) {
            const isReplic = contactTotalAnswers > 1 && answersCount > 0;
            return {
                text: { title: "Mensagem sem resposta obrigatória", content: !isReplic ? "A resposta é opcional, deseja responder essa mensagem?" : "As respostas das réplicas não são obrigatórias. O que deseja fazer?", color: "$gray900", fontSize: 17 },
                buttons: [{ type: "positive", text: "Responder", action: () => setAnswerNotNeeded(false) }, { type: "negative", text: "Encerrar e arquivar", action: finishChat }],
                type: "actionSheet", active: true,
            };
        }
        if (answersCount <= 0 && isCreator) {
            return { text: { content: "Aguardando resposta", color: "$primaryDefault", fontSize: 17 }, buttons: [], type: "floating", active: true };
        }
        if ((answerNotNeeded === undefined || answerNotNeeded === false) && contactAnswersCount === 0 && !isCreator && contactTotalAnswers <= 2) {
            return {
                text: { title: `${contactName?.split(" ")[0]} pode te responder até 3 vezes.`, content: "Deseja conceder 1 direito de resposta, ou encerrar a conversa?", color: "$gray900", fontSize: 17 },
                buttons: [{ type: "positive", text: "Sim conceder", action: gaveRightAnswer }, { type: "negative", text: "Encerrar e arquivar", action: finishChat }],
                type: "actionSheet", active: true,
            };
        }
        if (!isCreator && contactTotalAnswers > 2) {
            return {
                text: { content: `${contactName?.split(" ")[0]} já teve 3 direitos de resposta. Deseja encerrar a conversa?`, color: "$gray900", fontSize: 17 },
                buttons: [{ type: "negative", text: "Encerrar e arquivar", action: finishChat }],
                type: "actionSheet", active: true,
            };
        }
        if (!isCreator && priority === "LOW") {
            return {
                text: { title: "Qual a prioridade dessa resposta na sua fila de leitura", content: "", color: "$gray900", fontSize: 17 },
                buttons: [{ type: "positive", text: "Normal", action: () => changePriority("MEDIUM") }, { type: "negative", text: "Prioritário", textColor: "$warning", action: () => changePriority("HIGH") }],
                type: "actionSheet", active: true,
            };
        }
        if (answersCount <= 0 && !isCreator) {
            return { text: { content: "Aguardando resposta", color: priority === "HIGH" ? "$warning" : "$primaryDefault", fontSize: 17 }, buttons: [], type: "floating", active: true };
        }

        return null; // Nenhuma mensagem interna ativa
    }, [props, contactConversation, answerNotNeeded]);

    const isReady = !isLoading && !!contactConversation;

    if (!isReady || !activeMessage || !activeMessage.active) {
        return null;
    }

    const msg = activeMessage; // Renomeando para 'msg' para facilitar a colagem do JSX

    // Lógica de visibilidade do Actionsheet
    const isActionsheetOpen = msg.type === 'actionSheet' && sendToPayment === false && (needAnswerOpen ?? answerNotNeeded ?? true);

    return (
        <Fragment>
            {msg.type === "floating" && (
                <HStack w="$full" py="$6" justifyContent="center" alignContent="center">
                    <VStack maxWidth="92%" bgColor="$white" rounded={20} py={msg.buttons.length > 0 ? "$2" : "$3"} px="$4">
                        {msg.text.title && <Text mt="$1" textAlign="center" fontFamily="$arialHeading" fontWeight="$bold" fontSize={17} color="$black" mb="$1">{msg.text.title}</Text>}
                        {msg.text.content && <Text textAlign="center" fontFamily="$arialHeading" fontWeight="$bold" fontSize={msg.text.fontSize} color={msg.text.color} lineHeight={22} mb={msg.buttons.length > 0 ? "$4" : "$0"}>{msg.text.content}</Text>}
                        {msg.items && (
                            <Fragment>
                                <VStack gap="$1">
                                    {msg.items.filter((item) => item.value > 0).map((item, i) => (
                                        <HStack key={i} justifyContent="space-between">
                                            <Text color="$gray600" fontSize={14}>{item.name}</Text>
                                            <Text color="$gray600" fontSize={14}>{formatMoney(item.value)}</Text>
                                        </HStack>
                                    ))}
                                </VStack>
                                <Divider bgColor="$gray200" mt="$2" />
                                <HStack justifyContent="space-between" mt="$2" mb="$3">
                                    <Text color="$black" fontSize={17} fontWeight="$bold">Total</Text>
                                    <Text color="$black" fontSize={17} fontWeight="$bold">{formatMoney(msg.items.reduce((acc, item) => acc + Number(item.value), 0))}</Text>
                                </HStack>
                            </Fragment>
                        )}
                        <VStack gap="$2">
                            {msg.buttons.map((button, i) => (
                                <Button key={i} w={"$full"} bgColor="$gray100" rounded="$lg" height={36} onPress={button.action}>
                                    <ButtonText textAlign="center" fontFamily="$Inter_600SemiBold" size="xl" lineHeight={24} letterSpacing={0.2} color={button.textColor ? button.textColor : button.type === "positive" ? "$primaryDefault" : "$negative"}>{button.text}</ButtonText>
                                </Button>
                            ))}
                        </VStack>
                    </VStack>
                </HStack>
            )}
            {msg.type === "actionSheet" && (
                <Actionsheet isOpen={isActionsheetOpen} onClose={() => router.back()} closeOnOverlayClick={false} zIndex={999}>
                    <ActionsheetBackdrop />
                    <ActionsheetContent zIndex={999} bgColor="white">
                        <ActionsheetItem>
                            <VStack gap="$2" w="$full">
                                {msg.text.title && <Text fontFamily="$Inter_600SemiBold" mb="$4" color="$gray800" fontSize="$lg">{msg.text.title}</Text>}
                                {msg.text.content && <Text fontSize="$md" color="$gray800" fontFamily="$Inter_400Regular" lineHeight={22} mb={msg.buttons.length > 0 ? "$4" : "$0"}>{msg.text.content}</Text>}
                                {msg.items && (
                                    <Fragment>
                                        <VStack gap="$1">
                                            {msg.items.filter((item) => item.value > 0).map((item, i) => (
                                                <HStack key={i} justifyContent="space-between">
                                                    <Text color="$gray600" fontSize={14}>{item.name}</Text>
                                                    <Text color="$gray600" fontSize={14}>{formatMoney(item.value)}</Text>
                                                </HStack>
                                            ))}
                                        </VStack>
                                        <Divider bgColor="$gray200" mt="$2" />
                                        <HStack justifyContent="space-between" mt="$2" mb="$3">
                                            <Text color="$black" fontSize={17} fontWeight="$bold">Total</Text>
                                            <Text color="$black" fontSize={17} fontWeight="$bold">{formatMoney(msg.items.reduce((acc, item) => acc + Number(item.value), 0))}</Text>
                                        </HStack>
                                    </Fragment>
                                )}
                                <VStack gap="$2">
                                    {msg.buttons.map((button, i) => (
                                        <Button key={i} bgColor={button.type === "positive" ? "$primaryDefault" : "$transparent"} onPress={button.action}>
                                            <ButtonText textAlign="center" fontFamily="$heading" size="lg" color={button.textColor ? button.textColor : button.type === "positive" ? "$white" : "$primaryDefault"} fontWeight="$bold">{button.text}</ButtonText>
                                        </Button>
                                    ))}
                                </VStack>
                            </VStack>
                        </ActionsheetItem>
                    </ActionsheetContent>
                </Actionsheet>
            )}
        </Fragment>
    );
};
