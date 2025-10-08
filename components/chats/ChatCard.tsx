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

// ⬇️ Use o hook de formatadores
import { useDateFormatters } from "@/utils/dateFormat";

import { MessageText } from "./MessageText";

import Read from "@/assets/icons/appIcons/read.svg";
import Camera from "@/assets/icons/appIcons/camera.svg";
import ImageSquare from "@/assets/icons/appIcons/imageSquare.svg";

import { Colors } from "@/constants/Colors";
import { formatCentsToMoney } from "@/utils/money";
import { Paperclip } from "lucide-react-native";
import { useTranslation } from "react-i18next";

export type ChatCardProps = {
    icon: string | null;
    name: string | null;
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
    const { t } = useTranslation();
    const { formatMessageTime } = useDateFormatters();

    const HandleOpenConversation = async () => {
        if (chat.canClick === false) return;

        await queryClient.prefetchQuery({
            queryKey: ["conversationMessage", chat.id],
            queryFn: () => findConversationById(chat.id),
        });

        router.push(`/(conversations)/${chat.id}`);
    };

    const getAvatarContent = () => {
        if (icon) return { type: "icon", content: icon };

        if (name && name.trim() !== "") {
            return {
                type: "initial",
                content: name.charAt(0).toUpperCase(),
                bgColor: "$gray300",
            };
        }

        if (chat.participant?.gender) {
            const gender = chat.participant.gender;
            if (gender === "male")
                return { type: "gender", content: "M", bgColor: "$blue300" };
            if (gender === "female")
                return { type: "gender", content: "F", bgColor: "$pink200" };
        }

        return { type: "initial", content: "?", bgColor: "$gray300" };
    };

    const avatarContent = getAvatarContent();

    const generateRandomAsterisks = (conversationId: string | number) => {
        conversationId = String(conversationId);
        const seed = conversationId
            .split("")
            .reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const length = (seed % 6) + 5;
        return "*".repeat(length);
    };

    const messages = chat.messages ?? [];
    const lastMessage =
        messages.length > 0 ? messages[messages.length - 1] : undefined;
    const lastMessageRead = !!lastMessage?.readAt;

    const showAsterisks = chat.showBlurredPhoto || chat.displayPrice;
    const displayName = chat.displayPrice
        ? chat.paidPrice
            ? formatCentsToMoney(chat.paidPrice)
            : !isCreator
              ? t("chatCard.notPaid", "Não Pago")
              : name ||
                chat.participant?.gender ||
                t("chatCard.unknownUser", "Usuário desconhecido")
        : name ||
          chat.participant?.gender ||
          t("chatCard.unknownUser", "Usuário desconhecido");

    return (
        <Pressable
            pt="$4"
            onPress={HandleOpenConversation}
            onLongPress={onLongPress}
        >
            <HStack gap="$4" alignItems="center" pl="$1">
                <Avatar
                    size="lg"
                    bgColor={
                        avatarContent.type === "icon"
                            ? "transparent"
                            : (avatarContent as any).bgColor
                    }
                >
                    {avatarContent.type === "icon" ? (
                        <>
                            <AvatarImage
                                source={{ uri: (avatarContent as any).content }}
                                alt={
                                    name
                                        ? t(
                                              "chatCard.profilePhotoAlt",
                                              "Foto de perfil de {{name}}",
                                              { name },
                                          )
                                        : t(
                                              "chatCard.profilePhotoAltUnknown",
                                              "Foto de perfil",
                                          )
                                }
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
                    ) : (
                        <AvatarFallbackText color="$white">
                            {(avatarContent as any).content}
                        </AvatarFallbackText>
                    )}

                    {isOnline && <AvatarBadge />}
                </Avatar>

                <VStack flex={1}>
                    <ProfileName size="md">{displayName}</ProfileName>

                    <HStack alignItems="center">
                        {messages.length > 1 ? (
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
                                    {showAsterisks
                                        ? generateRandomAsterisks(chat.id)
                                        : t(
                                              "chatCard.newMessages",
                                              "{{count}} novas mensagens",
                                              {
                                                  count: messages.length,
                                              },
                                          )}
                                </Text>
                            </Fragment>
                        ) : lastMessage?.image ? (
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
                                    {t("chatCard.image", "Imagem")}
                                </Text>
                            </Fragment>
                        ) : lastMessage?.video ? (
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
                                    {t("chatCard.video", "Vídeo")}
                                </Text>
                            </Fragment>
                        ) : lastMessage?.document ? (
                            <Fragment>
                                <Paperclip size={16} color="#6B7280" />
                                <Text
                                    ml="$1"
                                    fontFamily="$arialBody"
                                    size="sm"
                                    color="#6B7280"
                                >
                                    {t("chatCard.document", "Documento")}
                                </Text>
                            </Fragment>
                        ) : (
                            <Fragment>
                                {lastMessageRead && !chat.showBlurredPhoto && (
                                    <Read
                                        width={12}
                                        height={12}
                                        stroke={Colors.primaryDefault}
                                        style={{ marginTop: 3, marginRight: 2 }}
                                    />
                                )}
                                <MessageText
                                    parseContent={!showAsterisks}
                                    content={
                                        showAsterisks
                                            ? generateRandomAsterisks(chat.id)
                                            : messages.length > 0
                                              ? (lastMessage?.content ?? "")
                                              : t(
                                                    "chatCard.sendFirstMessage",
                                                    "Envie a primeira mensagem",
                                                )
                                    }
                                    preview
                                    previewRead={lastMessageRead}
                                />
                            </Fragment>
                        )}
                    </HStack>
                </VStack>

                <Text fontFamily="$Inter_400Regular" size="xs" color="$gray600">
                    {formatMessageTime(
                        lastMessage?.createdAt ?? chat.createdAt,
                    )}
                </Text>
            </HStack>
        </Pressable>
    );
};
