import React, { useState } from "react";
import {
    Pressable,
    HStack,
    VStack,
    Text,
    Input,
    InputField,
    InputSlot,
} from "@/gluestackComponents";
import { SendMessageFormWithFaceTec } from "./SendMessageFormWithFaceTec";
import { AttachmentsMenu } from "./attachmentsMenu";
import {
    useObligatoryReplyDetection,
    useCanSendMessage,
} from "@/hooks/useObligatoryReplyDetection";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";

interface FakeTabsWithFaceTecProps {
    conversationId: string;
    sendMessage: any;
    contactConversation: any;
    user: any;
    setPaymentItems: any;
    paymentItems: any;
}

export const FakeTabsWithFaceTec: React.FC<FakeTabsWithFaceTecProps> = ({
    conversationId,
    sendMessage,
    contactConversation,
    user,
    setPaymentItems,
    paymentItems,
}) => {
    const [activeTab, setActiveTab] = useState<"quick" | "detailed">("quick");
    const [message, setMessage] = useState("");

    // Análise de resposta obrigatória
    const obligatoryAnalysis = useObligatoryReplyDetection(
        contactConversation,
        user,
    );
    const canSendAnalysis = useCanSendMessage(contactConversation, user);

    // Função para envio rápido de mensagem
    const handleQuickSend = () => {
        if (!message.trim()) return;

        if (!canSendAnalysis.canSend) {
            // Toast ou alerta sobre não poder enviar
            return;
        }

        // Para mensagens rápidas, se for resposta obrigatória, redirecionar para aba detalhada
        if (obligatoryAnalysis.requiresFaceTec) {
            setActiveTab("detailed");
            return;
        }

        // Enviar mensagem rápida (réplicas gratuitas)
        sendMessage({
            conversationId,
            content: message,
        });
        setMessage("");
    };

    const getTabIndicator = () => {
        if (obligatoryAnalysis.requiresFaceTec) {
            return {
                icon: "security",
                color: Colors.warning,
                text: "Verificação Necessária",
            };
        }

        if (obligatoryAnalysis.replyType === "free_reply") {
            return {
                icon: "chat",
                color: Colors.success0,
                text: "Réplica Gratuita",
            };
        }

        return null;
    };

    const tabIndicator = getTabIndicator();

    return (
        <VStack space="sm">
            {/* Indicador de status */}
            {tabIndicator && (
                <HStack
                    bg={`${tabIndicator.color}50`}
                    p="$2"
                    rounded="$md"
                    alignItems="center"
                    space="sm"
                    borderWidth={1}
                    borderColor={`${tabIndicator.color}200`}
                >
                    <MaterialIcons
                        name={tabIndicator.icon as any}
                        size={16}
                        color={tabIndicator.color}
                    />
                    <Text
                        fontSize="$xs"
                        color={`${tabIndicator.color}800`}
                        flex={1}
                    >
                        {tabIndicator.text}
                    </Text>
                    <Text fontSize="$xs" color="$gray600">
                        {contactConversation?.totalAnswers || 0}/3 respostas
                    </Text>
                </HStack>
            )}

            {/* Abas */}
            <HStack space="xs" bg="$gray100" p="$1" rounded="$lg">
                <Pressable
                    flex={1}
                    py="$2"
                    px="$3"
                    rounded="$md"
                    bg={activeTab === "quick" ? "$white" : "transparent"}
                    onPress={() => setActiveTab("quick")}
                >
                    <Text
                        textAlign="center"
                        fontSize="$sm"
                        fontWeight={
                            activeTab === "quick" ? "$semibold" : "$normal"
                        }
                        color={
                            activeTab === "quick" ? "$primary600" : "$gray600"
                        }
                    >
                        Resposta Rápida
                    </Text>
                </Pressable>

                <Pressable
                    flex={1}
                    py="$2"
                    px="$3"
                    rounded="$md"
                    bg={activeTab === "detailed" ? "$white" : "transparent"}
                    onPress={() => setActiveTab("detailed")}
                >
                    <Text
                        textAlign="center"
                        fontSize="$sm"
                        fontWeight={
                            activeTab === "detailed" ? "$semibold" : "$normal"
                        }
                        color={
                            activeTab === "detailed"
                                ? "$primary600"
                                : "$gray600"
                        }
                    >
                        Resposta Detalhada
                    </Text>
                </Pressable>
            </HStack>

            {/* Conteúdo das abas */}
            {activeTab === "quick" ? (
                <VStack space="sm">
                    {/* Aviso para resposta obrigatória */}
                    {obligatoryAnalysis.requiresFaceTec && (
                        <VStack
                            bg="$warning50"
                            p="$3"
                            rounded="$md"
                            borderWidth={1}
                            borderColor="$warning200"
                        >
                            <Text
                                fontSize="$sm"
                                fontWeight="$medium"
                                color="$warning800"
                            >
                                ⚠️ Resposta Obrigatória Detectada
                            </Text>
                            <Text fontSize="$xs" color="$warning700">
                                Para esta resposta, você precisa usar a
                                "Resposta Detalhada" com verificação de
                                identidade.
                            </Text>
                        </VStack>
                    )}

                    {/* Input de resposta rápida */}
                    <HStack
                        space="sm"
                        alignItems="center"
                        px="$2"
                        py="$3"
                        borderTopWidth={0.5}
                        borderTopColor="$gray300"
                    >
                        <AttachmentsMenu
                            conversationId={conversationId}
                            sendMessage={sendMessage}
                        />

                        <Input
                            flex={1}
                            variant="rounded"
                            bgColor="$white"
                            size="xl"
                            borderWidth={0}
                        >
                            <InputField
                                pl="$5"
                                bgColor="$white"
                                placeholder={
                                    obligatoryAnalysis.requiresFaceTec
                                        ? "Use a resposta detalhada para esta mensagem"
                                        : "Mensagem rápida..."
                                }
                                placeholderTextColor="#6B7280"
                                size="lg"
                                value={message}
                                onChangeText={setMessage}
                                editable={!obligatoryAnalysis.requiresFaceTec}
                            />
                            <InputSlot>
                                <Pressable
                                    rounded="$full"
                                    px="$4"
                                    py="$2"
                                    mr="$1"
                                    bgColor={
                                        obligatoryAnalysis.requiresFaceTec ||
                                        !canSendAnalysis.canSend
                                            ? "$gray400"
                                            : "$primaryDefault"
                                    }
                                    onPress={handleQuickSend}
                                    disabled={
                                        obligatoryAnalysis.requiresFaceTec ||
                                        !canSendAnalysis.canSend
                                    }
                                >
                                    <Text color="white" fontWeight="$bold">
                                        {obligatoryAnalysis.requiresFaceTec
                                            ? "Bloqueado"
                                            : "Enviar"}
                                    </Text>
                                </Pressable>
                            </InputSlot>
                        </Input>

                        <Text
                            fontSize={16}
                            fontFamily="$arialHeading"
                            color="$primaryDefault"
                        >
                            {Math.abs(
                                (contactConversation?.totalAnswers ?? 3) - 3,
                            )}
                            /3
                        </Text>
                    </HStack>
                </VStack>
            ) : (
                <SendMessageFormWithFaceTec
                    setPaymentItems={setPaymentItems}
                    sendMessage={sendMessage}
                    setFormActive={() => {}} // Não usado neste contexto
                    conversationId={conversationId}
                    contactPrice={contactConversation?.contact?.price || 0}
                    conversationData={contactConversation}
                    user={user}
                    recipientSettings={contactConversation?.contactSettings}
                />
            )}
        </VStack>
    );
};
