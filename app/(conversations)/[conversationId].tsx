import { Fragment, useEffect, useRef, useState } from "react";

import { ScrollView, Animated, Easing } from "react-native";

import { ProfileName, Label } from "@/components/typography";

import { useLocalSearchParams, useRouter } from "expo-router";

// ✅ ADICIONAR: Import do modal FaceTec
import { FaceTecVerificationModal } from '@/components/facetec/FaceTecVerificationModal';

import {
    Avatar,
    AvatarBadge,
    AvatarFallbackText,
    AvatarImage,
    Box,
    HStack,
    ImageBackground,
    Input,
    InputField,
    InputSlot,
    Pressable,
    Text,
    VStack,
} from "@/gluestackComponents";

import { useTranslation } from "react-i18next";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/Context/AuthProvider";
import { ConversationPriority, useChatContext } from "@/Context/ChatProvider";
import { User } from "@/Context/AuthProvider";

import { useOnlineUsersStore } from "@/stores/onlineUsersStore";

import { ConversationHeaderSkeleton } from "@/components/chats/ConversationHeaderSkeleton";
import { findConversationById } from "@/connection/conversations/ConversationConnection";
import { ConversationSkeleton } from "@/components/chats/ConversationSkeleton";
import { InternalMessages } from "@/components/chats/InternalMessages";
import { AttachmentsMenu } from "@/components/chats/attachmentsMenu";
import { SendMessageForm } from "@/components/chats/SendMessageForm";
import { Message } from "@/components/tabs/conversations/Message";
import { Confirmation } from "@/components/payment/Confirmation";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { BackLeft } from "@/components/ui/BackArrow";
import { ReviewStars } from "@/components/ui/ReviewStars";
import { FakeTabs } from "@/components/chats/Faketabs";
import { GoBack } from "@/components/ui/GoBack";

import { formatCentsToMoney } from "@/utils/money";

import { toast } from "burnt";

import { MaterialIcons } from "@expo/vector-icons";

import { Colors } from "@/constants/Colors";

export type PaymentItems = {
    name: string;
    description?: string;
    amount: number;
    quantity: number;
}[];

const ChatsScreen = () => {
    const { t } = useTranslation();

    const router = useRouter();
    const { user } = useAuth();

    const [paymentItems, setPaymentItems] = useState<PaymentItems>([]);

    const [sendToPayment, setSendToPayment] = useState(false);

    // ✅ ADICIONAR: States para FaceTec
    const [showFaceTecModal, setShowFaceTecModal] = useState(false);
    const [pendingMessage, setPendingMessage] = useState('');

    const { conversationId } = useLocalSearchParams<{
        conversationId: string;
    }>();

    const { data: contactConversation, isLoading } = useQuery({
        queryKey: ["conversationMessage", conversationId],
        queryFn: () => findConversationById(conversationId),
        staleTime: 20000,
    });

    const shouldShowFakeTabs = (
        user: User | null | undefined,
        contactConversation: any,
        isLoading: boolean,
    ) => {
        if (!user || user.type !== "PROFESSIONAL") {
            return false;
        }

        if (isLoading) {
            return false;
        }

        if (!contactConversation) {
            return false;
        }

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

        if (isFinished && !isCreator) {
            return true;
        }

        if (
            user &&
            user.type === "PROFESSIONAL" &&
            answersCount > 0 &&
            !isCreator &&
            !needReply
        ) {
            const hasToPay =
                messages.every((message: any) => message.deliveredAt == null) &&
                isCreator;
            const hasOtherBlockingConditions =
                hasToPay ||
                (isPresenting && messages.length === 0) ||
                ((isPresenting ||
                    (contactTotalAnswers > 1 && answersCount > 0)) &&
                    !isCreator &&
                    messages.length > 0) ||
                (!isCreator &&
                    contactAnswersCount === 0 &&
                    contactTotalAnswers <= 2) ||
                (!isCreator && contactTotalAnswers > 2) ||
                (!isCreator && priority === "LOW");

            if (!hasOtherBlockingConditions) return true;
        }

        const blockingConditions = [
            // 1. Precisa pagar para enviar mensagem
            () =>
                messages.every((message: any) => message.deliveredAt == null) &&
                isCreator,

            // 2. Aguardando apresentação
            () => isPresenting && messages.length === 0,

            // 3. Resposta obrigatória pendente
            () => needReply,

            // 4. Precisa responder mensagem opcional
            () =>
                (isPresenting ||
                    (contactTotalAnswers > 0 && answersCount > 0)) &&
                !isCreator &&
                messages.length > 0,

            // 5. Aguardando resposta como criador
            () => answersCount <= 0 && isCreator,

            // 6. Precisa conceder direitos de resposta
            () =>
                !isCreator &&
                contactAnswersCount === 0 &&
                contactTotalAnswers <= 2,

            // 7. Já deu todos os direitos de resposta
            () => !isCreator && contactTotalAnswers > 2,

            // 8. Precisa definir prioridade
            () => !isCreator && priority === "LOW",
        ];

        console.log("🔍 VERIFICANDO CONDIÇÕES DE BLOQUEIO PARA:", {
            conversationId,
            userType: user?.type,
            isCreator,
            isFinished,
            messagesCount: messages?.length || 0,
        });

        const conditionDescriptions = [
            "1. Precisa pagar para enviar mensagem",
            "2. Aguardando apresentação",
            "3. Resposta obrigatória pendente",
            "4. Precisa responder mensagem opcional",
            "5. Aguardando resposta como criador",
            "6. Precisa conceder direitos de resposta",
            "7. Já deu todos os direitos de resposta",
            "8. Precisa definir prioridade",
        ];

        const triggeredCondition = blockingConditions.find((condition) =>
            condition(),
        );
        if (triggeredCondition) {
            // Encontrar o índice da condição para identificar qual é
            const conditionIndex = blockingConditions.findIndex(
                (condition) => condition === triggeredCondition,
            );
            console.log(
                `🚫 CONDIÇÃO DE BLOQUEIO ATINGIDA: ${conditionDescriptions[conditionIndex]}`,
            );
        } else {
            console.log(
                "✅ NENHUMA CONDIÇÃO DE BLOQUEIO ATINGIDA - Chat liberado",
            );
        }

        return !blockingConditions.some((condition) => condition());
    };

    const {
        joinConversation,
        leaveConversation,
        sendMessage,
        gaveAnswerRight,
        finishConversation,
        markMessagesAsRead,
        changeConversationPriority,
    } = useChatContext();

    const [formActive, setFormActive] = useState(false);

    const [message, setMessage] = useState("");

    const [needAnswerOpen, setNeedAnswerOpen] = useState<boolean | undefined>(
        undefined,
    );

    const scrollViewRef = useRef<ScrollView | null>(null);

    // Estados para controlar a tela de avaliação com delay
    const [showReviewScreen, setShowReviewScreen] = useState(false);
    const [reviewAnimation] = useState(new Animated.Value(0));
    const [showReviewButton, setShowReviewButton] = useState(false);

    // ✅ ADICIONAR: Função para verificar se é resposta obrigatória
    const isObligatoryReply = () => {
        if (!contactConversation || !user) return false;
        
        // Se é usuário PROFESSIONAL e não é criador da conversa
        if (user.type === "PROFESSIONAL" && !contactConversation.isCreator) {
            // Se ainda não respondeu nenhuma vez (primeira resposta obrigatória)
            if (contactConversation.totalAnswers === 0) {
                return true;
            }
        }
        
        return false;
    };

    // ✅ CORRIGIDO: Função modificada de envio
    const handleSendMessage = () => {
        if (!message.trim()) return;
        
        // Se é resposta obrigatória, mostrar FaceTec
        if (isObligatoryReply()) {
            setPendingMessage(message);
            setShowFaceTecModal(true);
            return;
        }
        
        // Senão, enviar direto
        setMessage("");
        sendMessage({
            conversationId,
            content: message,
        });
    };

    // ✅ CORRIGIDO: Função para enviar após verificação FaceTec
    const handleFaceTecSuccess = (verificationData: any) => {
        try {
            console.log('🎉 FaceTec verificação bem-sucedida:', verificationData);
            
            // Enviar mensagem com dados de verificação
            sendMessage({
                conversationId,
                content: pendingMessage,
                faceTecVerification: verificationData
            });
            
            // Limpar estados
            setMessage('');
            setPendingMessage('');
            setShowFaceTecModal(false);
            
            // Toast de sucesso
            toast({
                title: "Verificação concluída",
                message: "Resposta obrigatória enviada com sucesso",
                preset: "done",
                haptic: "success",
            });
            
        } catch (error) {
            console.error('❌ Erro ao enviar mensagem após FaceTec:', error);
            
            toast({
                title: "Erro ao enviar",
                message: "Tente novamente",
                preset: "error",
            });
        }
    };

    // ✅ CORRIGIDO: Função para tratar erro do FaceTec
    const handleFaceTecError = (error: string) => {
        console.log('❌ FaceTec erro:', error);
        
        // Fechar modal silenciosamente
        setShowFaceTecModal(false);
        setPendingMessage('');
        
        // NÃO mostrar toast de erro - deixar o usuário tentar novamente sem pressão
    };

    const likeAnswer = (need: boolean) => {
        setPaymentItems((prev) => [
            ...prev,
            {
                name: "Resposta",
                amount: Number(
                    (
                        (contactConversation?.contact.price ?? 10000) * 0.1
                    ).toFixed(2),
                ),
                quantity: need ? 1 : 0,
            },
        ]);
    };

    useEffect(() => {
        if (!conversationId) return;

        joinConversation({ conversationId });

        markMessagesAsRead({ conversationId });
        return () => {
            leaveConversation({ conversationId });
        };
    }, [
        conversationId,
        joinConversation,
        leaveConversation,
        markMessagesAsRead,
    ]);

    useEffect(() => {
        if (!scrollViewRef.current) return;
        scrollViewRef.current.scrollToEnd({ animated: true });
    }, [
        contactConversation?.answersCount,
        contactConversation?.isFinished,
        contactConversation?.messages,
    ]);

    useEffect(() => {
        const messages = contactConversation?.messages ?? [];
        const priceSettings =
            contactConversation?.contactSettings?.priceSettings;
        const basePrice = contactConversation?.contact.price ?? 10000;

        markMessagesAsRead({ conversationId });

        if (
            (messages.length ?? 0) === 0 &&
            (contactConversation?.isCreator ?? true) &&
            !isLoading
        ) {
            setFormActive(true);
        } else if (
            messages.every(
                (message) =>
                    message.senderId === user?.id &&
                    message.deliveredAt === null,
            )
        ) {
            const calculateMediaAmount = (
                type: "image" | "video" | "document",
            ) => {
                if (!priceSettings) return basePrice * 0.1;

                const percentage =
                    type === "image"
                        ? (priceSettings.imagePercentage ?? 10)
                        : type === "video"
                          ? (priceSettings.videoPercentage ?? 10)
                          : (priceSettings.attachmentPercentage ?? 10);

                return Math.round(basePrice * (percentage / 100));
            };

            setPaymentItems([
                {
                    name: "Mensagem",
                    amount: basePrice,
                    quantity: 1,
                },
                ...messages.slice(1).map((message) => ({
                    name: message.document
                        ? "Documento"
                        : message.image
                          ? "Imagem"
                          : "Vídeo",
                    amount: calculateMediaAmount(
                        message.document
                            ? "document"
                            : message.image
                              ? "image"
                              : "video",
                    ),
                    quantity: 1,
                })),
            ]);
        }
    }, [
        user,
        isLoading,
        contactConversation,
        conversationId,
        markMessagesAsRead,
    ]);

    const contact = contactConversation?.contact;

    const isReviewed = contactConversation?.isReviewed;
    const isFinished = contactConversation?.isFinished;
    const isCreator = contactConversation?.isCreator;

    useEffect(() => {
        const shouldShowReview =
            isCreator &&
            !isReviewed &&
            isFinished &&
            contactConversation &&
            !isLoading;

        if (shouldShowReview) {
            setShowReviewButton(true);

            const timer = setTimeout(() => {
                setShowReviewScreen(true);
                Animated.timing(reviewAnimation, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }).start();
            }, 3000);

            return () => clearTimeout(timer);
        } else {
            setShowReviewScreen(false);
            setShowReviewButton(false);
            reviewAnimation.setValue(0);
        }
    }, [
        isCreator,
        isReviewed,
        isFinished,
        contactConversation,
        isLoading,
        reviewAnimation,
    ]);

    const onlineUsers = useOnlineUsersStore((state) => state.onlineUsers);
    const isOnline = onlineUsers.includes(Number(contact?.id));

    return (
        <BaseContainer px="$0" pt={36}>
            {showReviewButton && !showReviewScreen ? (
                <VStack
                    flex={1}
                    justifyContent="center"
                    alignItems="center"
                    px="$6"
                >
                    <Box position="absolute" top="$6" left="$4" zIndex={1000}>
                        <BackLeft />
                    </Box>
                    <VStack alignItems="center" gap="$4">
                        <Text
                            fontSize="$xl"
                            fontWeight="$bold"
                            color="$gray800"
                            textAlign="center"
                        >
                            Conversa Finalizada
                        </Text>
                        <Text
                            fontSize="$md"
                            color="$gray600"
                            textAlign="center"
                            lineHeight="$lg"
                        >
                            Agora você pode avaliar o profissional pelo serviço
                            prestado. Esta avaliação ajuda outros usuários a
                            encontrarem os melhores profissionais.
                        </Text>
                        <Box mt="$4">
                            <Text fontSize="$sm" color="$gray500">
                                Carregando avaliação...
                            </Text>
                        </Box>
                    </VStack>
                </VStack>
            ) : showReviewScreen ? (
                <Animated.View
                    style={{
                        flex: 1,
                        opacity: reviewAnimation,
                        transform: [
                            {
                                scale: reviewAnimation.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [0.8, 1],
                                }),
                            },
                        ],
                    }}
                >
                    <VStack
                        flex={1}
                        justifyContent="center"
                        alignItems="center"
                    >
                        <Box
                            position="absolute"
                            top="$6"
                            left="$4"
                            zIndex={1000}
                        >
                            <BackLeft />
                        </Box>
                        {user && contact && conversationId ? (
                            <ReviewStars
                                reviewerId={Number(user.id)}
                                reviewedUserId={Number(contact.id)}
                                conversationId={Number(conversationId)}
                                onSuccess={() => {
                                    toast({
                                        title: t(
                                            "review.success",
                                            "Avaliação enviada com sucesso!",
                                        ),
                                        haptic: "success",
                                        preset: "done",
                                    });
                                    router.back();
                                }}
                            />
                        ) : (
                            <Box>
                                <Text>
                                    Ocorreu um erro ao carregar a avaliação,
                                    tente novamente mais tarde
                                </Text>
                            </Box>
                        )}
                    </VStack>
                </Animated.View>
            ) : (
                <>
                    <HStack
                        gap="$3"
                        px="$3"
                        py="$2"
                        alignItems="center"
                        borderColor="$gray200"
                        bgColor="$white"
                        borderBottomWidth={1}
                    >
                        <GoBack
                            onPress={() => {
                                if (
                                    formActive &&
                                    (contactConversation?.messages.length ??
                                        0) > 0
                                ) {
                                    setFormActive(false);
                                    return;
                                }
                                router.back();
                            }}
                        />
                        <Pressable
                            gap="$3"
                            alignItems="center"
                            flexDirection="row"
                            onPress={() => {
                                if (!contact || isLoading) return;

                                router.push(`/(profile)/${contact.uuid}`);
                            }}
                        >
                            {isLoading ? (
                                <ConversationHeaderSkeleton />
                            ) : (
                                contact && (
                                    <Fragment>
                                        <Avatar size="sm">
                                            <AvatarFallbackText>
                                                {contact.name}
                                            </AvatarFallbackText>
                                            {contact.icon && (
                                                <AvatarImage
                                                    source={{
                                                        uri: contact.icon,
                                                    }}
                                                    alt={`Foto de perfil de ${contact.name}`}
                                                />
                                            )}
                                            {isOnline && (
                                                <AvatarBadge/>
                                            )}
                                        </Avatar>
                                        <VStack gap={2}>
                                            <HStack
                                                alignItems="center"
                                                gap="$1"
                                            >
                                                <ProfileName size="md">
                                                    {contact.name}
                                                </ProfileName>

                                                {contact.verifiedAt !==
                                                    null && (
                                                    <MaterialIcons
                                                        name="verified"
                                                        size={12}
                                                        color={
                                                            Colors.primaryDefault
                                                        }
                                                        style={{ marginTop: 2 }}
                                                    />
                                                )}
                                            </HStack>
                                            <HStack
                                                alignItems="center"
                                                gap="$1"
                                            >
                                                <Label size="sm">
                                                    {formatCentsToMoney(
                                                        contact.price,
                                                    )}
                                                </Label>
                                                {isOnline && (
                                                    <Label
                                                        size="sm"
                                                        color="$green600"
                                                    >
                                                        • Online
                                                    </Label>
                                                )}
                                            </HStack>
                                        </VStack>
                                    </Fragment>
                                )
                            )}
                        </Pressable>
                    </HStack>
                    <VStack flex={1}>
                        {formActive ? (
                            <SendMessageForm
                                setPaymentItems={setPaymentItems}
                                sendMessage={sendMessage}
                                setFormActive={setFormActive}
                                conversationId={conversationId}
                                contactPrice={contact?.price ?? 10000}
                                recipientSettings={
                                    contactConversation?.contactSettings
                                }
                            />
                        ) : (
                            <VStack flex={1}>
                                <ImageBackground
                                    source={require("@/assets/images/chatBackground.png")}
                                    w="$full"
                                    h="$full"
                                    resizeMode="cover"
                                    zIndex={2}
                                    position="relative"
                                    alt="Imagem de fundo do chat"
                                >
                                    {!contactConversation && isLoading ? (
                                        <ConversationSkeleton />
                                    ) : !contactConversation ? (
                                        <VStack
                                            px="$3"
                                            alignItems="center"
                                            justifyContent="center"
                                            flex={1}
                                            mb="$4"
                                        >
                                            <Box>
                                                <Text
                                                    fontSize="$lg"
                                                    color="#6B7280"
                                                >
                                                    Nenhuma mensagem encontrada
                                                </Text>
                                            </Box>
                                        </VStack>
                                    ) : (
                                        <ScrollView
                                            ref={scrollViewRef}
                                            showsVerticalScrollIndicator={false}
                                            contentContainerStyle={{
                                                zIndex: 3,
                                                paddingHorizontal: 12,
                                                paddingBottom:
                                                    contactConversation?.isFinished &&
                                                    !contactConversation?.isCreator
                                                        ? 96
                                                        : 12,
                                            }}
                                        >
                                            {contact &&
                                                contactConversation.messages.map(
                                                    (message, index) => (
                                                        <Message
                                                            key={index}
                                                            message={message}
                                                            contact={contact}
                                                            isFirst={
                                                                index === 0
                                                            }
                                                            user={user}
                                                        />
                                                    ),
                                                )}
                                            <InternalMessages
                                                isLoading={isLoading}
                                                handleSendToPayment={() => {
                                                    setSendToPayment(true);
                                                }}
                                                sendToPayment={sendToPayment}
                                                likeToAnswer={likeAnswer}
                                                contactConversation={
                                                    contactConversation
                                                }
                                                gaveRightAnswer={() =>
                                                    gaveAnswerRight({
                                                        conversationId,
                                                    })
                                                }
                                                finishChat={() =>
                                                    finishConversation({
                                                        conversationId,
                                                    })
                                                }
                                                changePriority={(
                                                    priority: ConversationPriority,
                                                ) =>
                                                    changeConversationPriority({
                                                        conversationId,
                                                        priority,
                                                    })
                                                }
                                                paymentItems={paymentItems}
                                                contactName={contact?.name}
                                                needAnswerOpen={needAnswerOpen}
                                                setNeedAnswerOpen={
                                                    setNeedAnswerOpen
                                                }
                                            />
                                        </ScrollView>
                                    )}
                                    {shouldShowFakeTabs(
                                        user,
                                        contactConversation,
                                        isLoading,
                                    ) && <FakeTabs />}
                                    {(contactConversation?.answersCount ?? 1) >
                                        0 &&
                                        (contactConversation?.messages.length ??
                                            0) > 0 &&
                                        !contactConversation?.isFinished && (
                                            <HStack
                                                bgColor="$gray100"
                                                px="$2"
                                                py="$3"
                                                zIndex={4}
                                                justifyContent="space-between"
                                                alignItems="center"
                                                borderTopWidth={0.5}
                                                borderTopColor="$gray300"
                                                gap="$2"
                                            >
                                                <AttachmentsMenu
                                                    conversationId={
                                                        conversationId
                                                    }
                                                    sendMessage={sendMessage}
                                                />
                                                <Input
                                                    flex={1}
                                                    variant="rounded"
                                                    bgColor="$white"
                                                    size="xl"
                                                    borderWidth={0}
                                                    alignItems="center"
                                                >
                                                    <InputField
                                                        pl="$5"
                                                        bgColor="$white"
                                                        placeholder="Mensagem..."
                                                        placeholderTextColor="#6B7280"
                                                        size="lg"
                                                        value={message}
                                                        onChangeText={
                                                            setMessage
                                                        }
                                                    />
                                                    <InputSlot>
                                                        <Pressable
                                                            rounded="$full"
                                                            px="$4"
                                                            py="$2"
                                                            mr="$1"
                                                            bgColor="$primaryDefault"
                                                            onPress={handleSendMessage}
                                                        >
                                                            <Text
                                                                color="white"
                                                                fontWeight="$bold"
                                                            >
                                                                Enviar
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
                                                        (contactConversation?.totalAnswers ??
                                                            3) - 3,
                                                    )}
                                                    /3
                                                </Text>
                                            </HStack>
                                        )}
                                </ImageBackground>
                            </VStack>
                        )}
                    </VStack>
                    {sendToPayment && (
                        <Confirmation
                            contact={contactConversation?.contact}
                            conversationId={conversationId}
                            paymentItems={paymentItems}
                            setSendToPayment={setSendToPayment}
                        />
                    )}

                    {/* ✅ CORRIGIDO: Modal FaceTec com handlers separados */}
                    <FaceTecVerificationModal
                        isOpen={showFaceTecModal}
                        onClose={() => {
                            setShowFaceTecModal(false);
                            setPendingMessage('');
                        }}
                        onVerificationSuccess={handleFaceTecSuccess}
                        onVerificationError={handleFaceTecError}
                        title="Resposta Obrigatória"
                        description="Esta é sua primeira resposta a uma mensagem paga. Para garantir a autenticidade, precisamos verificar sua identidade."
                    />
                </>
            )}
        </BaseContainer>
    );
};

export default ChatsScreen;

