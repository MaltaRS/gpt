import { Fragment } from "react";

import { useRouter } from "expo-router";

import {
    Avatar,
    AvatarBadge,
    AvatarFallbackText,
    AvatarImage,
    Box,
    HStack,
    Pressable,
    Text,
    VStack,
} from "@/gluestackComponents";

import {
    Conversation,
    findConversationById,
} from "@/connection/conversations/ConversationConnection";

import { ProfileName } from "@/components/typography";

import { useQueryClient } from "@tanstack/react-query";
import { formatMessageTime } from "@/utils/dateFormat";

import { MessageText } from "./MessageText";

import Read from "@/assets/icons/appIcons/read.svg";
import Camera from "@/assets/icons/appIcons/camera.svg";
import ImageSquare from "@/assets/icons/appIcons/imageSquare.svg";

import { Colors } from "@/constants/Colors";

import { formatCentsToMoney } from "@/utils/money";
import { Paperclip } from "lucide-react-native";

export type ChatCardProps = {
    icon: string | null;
    name: string;
    chat: Conversation;
    isOnline: boolean;
    isProfessional: boolean;
    isCreator: boolean;
    onLongPress: () => void;
};

export const ChatCard = ({
    icon,
    name,
    chat,
    isOnline,
    isProfessional,
    isCreator,
    onLongPress,
}: ChatCardProps) => {
    const router = useRouter();
    const queryClient = useQueryClient();

    const HandleOpenConversation = async () => {
        // Check if the conversation can be clicked
        if (chat.canClick === false) {
            return; // Do nothing if it can't be clicked
        }

        await queryClient.prefetchQuery({
            queryKey: ["conversationMessage", chat.id],
            queryFn: () => findConversationById(chat.id),
        });

        router.push(`/(conversations)/${chat.id}`);
    };

    const newMessages = chat.messages;

    const lastMessage = newMessages[newMessages.length - 1] ?? "";

    const lastMessageRead =
        newMessages.length > 0 && !!newMessages[newMessages.length - 1].readAt;

    return (
        <Pressable
            pt="$4"
            onPress={HandleOpenConversation}
            onLongPress={onLongPress}
        >
            <HStack gap="$4" alignItems="center">
                <Avatar size="lg">
                    <AvatarFallbackText>{name}</AvatarFallbackText>
                    {icon && (
                        <>
                            <AvatarImage
                                source={{
                                    uri: icon,
                                }}
                                alt={`Profile photo of ${name}`}
                            />
                            {chat.showBlurredPhoto && (
                                <Box
                                    position="absolute"
                                    top={0}
                                    left={0}
                                    right={0}
                                    bottom={0}
                                    bgColor="$gray200"
                                    opacity={0.6}
                                    borderRadius="$full"
                                />
                            )}
                        </>
                    )}

                    {isOnline && <AvatarBadge />}
                </Avatar>
                <VStack flex={1}>
                    <ProfileName size="md">
                        {chat.displayPrice
                            ? formatCentsToMoney(chat.paidPrice)
                            : !isProfessional || isCreator
                              ? name || "Unknown User"
                              : chat.paidPrice > 0
                                ? formatCentsToMoney(chat.paidPrice)
                                : "Not paid"}
                    </ProfileName>
                    <HStack alignItems="center">
                        {newMessages.length > 1 ? (
                            <Fragment>
                                <Box
                                    width={5}
                                    height={5}
                                    borderRadius="$full"
                                    bgColor="$primaryDefault"
                                />
                                <Text
                                    fontFamily="$arialBody"
                                    pl={6}
                                    size="sm"
                                    color="$primaryDefault"
                                >
                                    {newMessages.length} novas mensagens
                                </Text>
                            </Fragment>
                        ) : lastMessage.image ? (
                            <Fragment>
                                <ImageSquare
                                    width={14}
                                    height={14}
                                    color="#6B7280"
                                />
                                <Text
                                    ml="$1"
                                    fontFamily="$arialBody"
                                    size="sm"
                                    color="#6B7280"
                                >
                                    Imagem
                                </Text>
                            </Fragment>
                        ) : lastMessage.video ? (
                            <Fragment>
                                <Camera
                                    width={16}
                                    height={16}
                                    color="#6B7280"
                                />
                                <Text
                                    ml="$1"
                                    fontFamily="$arialBody"
                                    size="sm"
                                    color="#6B7280"
                                >
                                    Vídeo
                                </Text>
                            </Fragment>
                        ) : lastMessage.document ? (
                            <Fragment>
                                <Paperclip size={16} color="#6B7280" />
                                <Text
                                    ml="$1"
                                    fontFamily="$arialBody"
                                    size="sm"
                                    color="#6B7280"
                                >
                                    Documento
                                </Text>
                            </Fragment>
                        ) : (
                            <Fragment>
                                {lastMessageRead && (
                                    <Read
                                        width={12}
                                        height={12}
                                        stroke={Colors.primaryDefault}
                                        style={{
                                            marginTop: 3,
                                            marginRight: 2,
                                        }}
                                    />
                                )}
                                <MessageText
                                    content={
                                        newMessages.length > 0
                                            ? lastMessage.content
                                            : "Envie a primeira mensagem"
                                    }
                                    preview
                                    previewRead={lastMessageRead}
                                />
                            </Fragment>
                        )}
                    </HStack>
                </VStack>
                <Text fontFamily="$Inter_400Regular" size="xs" color="$gray600">
                    {newMessages.length > 0
                        ? formatMessageTime(
                              newMessages[newMessages.length - 1].createdAt,
                          )
                        : formatMessageTime(chat.createdAt)}
                </Text>
            </HStack>
        </Pressable>
    );
};
