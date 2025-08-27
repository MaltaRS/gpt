import React, { useState } from "react";
import { 
    Pressable, 
    HStack, 
    VStack, 
    Text, 
    Input, 
    InputField, 
    InputSlot 
} from "@/gluestackComponents";
import { FaceTecVerificationModal } from "@/components/facetec/FaceTecVerificationModal";
import { AttachmentsMenu } from "@/components/chats/attachmentsMenu";
import { useObligatoryReplyDetection, useCanSendMessage } from "@/hooks/useObligatoryReplyDetection";
import { MaterialIcons } from "@expo/vector-icons";
import { Colors } from "@/constants/Colors";
import { toast } from "burnt";

interface FakeTabsWithFaceTecSimplifiedProps {
    conversationId: string;
    sendMessage: any;
    contactConversation: any;
    user: any;
    setPaymentItems: any;
    paymentItems: any;
}

export const FakeTabsWithFaceTecSimplified: React.FC<FakeTabsWithFaceTecSimplifiedProps> = ({
    conversationId,
    sendMessage,
    contactConversation,
    user,
    setPaymentItems,
    paymentItems,
}) => {
    const [message, setMessage] = useState("");
    const [showFaceTecModal, setShowFaceTecModal] = useState(false);
    const [faceTecVerification, setFaceTecVerification] = useState<any>(null);

    // Análise de resposta obrigatória
    const obligatoryAnalysis = useObligatoryReplyDetection(contactConversation, user);
    const canSendAnalysis = useCanSendMessage(contactConversation, user);

    // Função para envio de mensagem
    const handleSendMessage = () => {
        if (!message.trim()) return;
        
        if (!canSendAnalysis.canSend) {
            toast({
                title: "Não é possível enviar",
                message: canSendAnalysis.reason,
                preset: "error",
            });
            return;
        }

        // Se é resposta obrigatória e requer FaceTec
        if (obligatoryAnalysis.requiresFaceTec && !faceTecVerification) {
            setShowFaceTecModal(true);
            return;
        }

        // Enviar mensagem
        sendMessage({
            conversationId,
            content: message,
            faceTecVerification: obligatoryAnalysis.requiresFaceTec ? faceTecVerification : undefined,
        });
        
        setMessage("");
        setFaceTecVerification(null);
    };

    // Handlers do FaceTec
    const handleFaceTecSuccess = (verificationData: any) => {
        setFaceTecVerification(verificationData);
        setShowFaceTecModal(false);
        
        // Enviar mensagem após verificação
        sendMessage({
            conversationId,
            content: message,
            faceTecVerification: verificationData,
        });
        
        setMessage("");
        setFaceTecVerification(null);
    };

    const handleFaceTecError = (error: string) => {
        toast({
            title: "Verificação Falhou",
            message: error,
            preset: "error",
        });
        setShowFaceTecModal(false);
    };

    const getStatusIndicator = () => {
        if (obligatoryAnalysis.requiresFaceTec) {
            return {
                icon: "security",
                color: Colors.warning,
                text: "Verificação de Identidade Necessária",
                description: "Esta é sua primeira resposta a uma mensagem paga"
            };
        }
        
        if (obligatoryAnalysis.replyType === 'free_reply') {
            return {
                icon: "chat",
                color: Colors.success,
                text: "Réplica Gratuita",
                description: obligatoryAnalysis.reason
            };
        }

        return null;
    };

    const statusIndicator = getStatusIndicator();

    return (
        <VStack space="sm">
            {/* Indicador de status */}
            {statusIndicator && (
                <HStack 
                    bg={`${statusIndicator.color}50`} 
                    p="$3" 
                    rounded="$md" 
                    alignItems="center" 
                    space="sm"
                    borderWidth={1}
                    borderColor={`${statusIndicator.color}200`}
                    mx="$2"
                >
                    <MaterialIcons 
                        name={statusIndicator.icon as any} 
                        size={20} 
                        color={statusIndicator.color} 
                    />
                    <VStack flex={1} space="xs">
                        <Text fontSize="$sm" fontWeight="$medium" color={`${statusIndicator.color}800`}>
                            {statusIndicator.text}
                        </Text>
                        <Text fontSize="$xs" color={`${statusIndicator.color}700`}>
                            {statusIndicator.description}
                        </Text>
                    </VStack>
                    <Text fontSize="$xs" color="$gray600">
                        {contactConversation?.totalAnswers || 0}/3
                    </Text>
                </HStack>
            )}

            {/* Input de resposta */}
            <HStack 
                space="sm" 
                alignItems="center"
                px="$2"
                py="$3"
                borderTopWidth={0.5}
                borderTopColor="$gray300"
                bgColor="$gray100"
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
                                ? "Digite sua resposta (verificação necessária)"
                                : "Mensagem..."
                        }
                        placeholderTextColor="#6B7280"
                        size="lg"
                        value={message}
                        onChangeText={setMessage}
                    />
                    <InputSlot>
                        <Pressable
                            rounded="$full"
                            px="$4"
                            py="$2"
                            mr="$1"
                            bgColor={
                                !canSendAnalysis.canSend || !message.trim()
                                    ? "$gray400" 
                                    : obligatoryAnalysis.requiresFaceTec
                                        ? Colors.warning
                                        : "$primaryDefault"
                            }
                            onPress={handleSendMessage}
                            disabled={!canSendAnalysis.canSend || !message.trim()}
                        >
                            <Text
                                color="white"
                                fontWeight="$bold"
                                fontSize="$sm"
                            >
                                {obligatoryAnalysis.requiresFaceTec ? "Verificar" : "Enviar"}
                            </Text>
                        </Pressable>
                    </InputSlot>
                </Input>
                
                <Text
                    fontSize={16}
                    fontFamily="$arialHeading"
                    color="$primaryDefault"
                >
                    {Math.abs((contactConversation?.totalAnswers ?? 3) - 3)}/3
                </Text>
            </HStack>

            {/* Modal de verificação FaceTec */}
            <FaceTecVerificationModal
                isOpen={showFaceTecModal}
                onClose={() => setShowFaceTecModal(false)}
                onVerificationSuccess={handleFaceTecSuccess}
                onVerificationError={handleFaceTecError}
                title="Verificação para Resposta Obrigatória"
                description="Para garantir a autenticidade da resposta, precisamos verificar sua identidade antes de enviar esta mensagem obrigatória."
            />
        </VStack>
    );
};

