import { Alert, Linking } from "react-native";
import { User } from "@/Context/AuthProvider";
import {
  HStack,
  Box,
  VStack,
  Text,
  Image,
  Pressable,
  Icon,
  useToken,
} from "@/gluestackComponents";

import { useDateFormatters } from "@/utils/dateFormat";
import Read from "@/assets/icons/appIcons/read.svg";
import { Message as ConnectionMessageProps } from "@/connection/conversations/ConversationConnection";
import { MessageText } from "@/components/chats/MessageText";
import { Check, FileText } from "lucide-react-native";

type MessageProps = {
  message: ConnectionMessageProps;
  isFirst: boolean;
  contact: User;
  user: User | null | undefined;
};

export const Message = ({ isFirst, message, user }: MessageProps) => {
  const { formatTime } = useDateFormatters();

  const { senderId, content, createdAt, image, readAt, document, deliveredAt } =
    message;

  const isLoggedUser = senderId === user?.id;
  const read = !!readAt;
  const widthOfTimeContainer = isLoggedUser ? 56 : 36;
  const primaryDefaultHex = useToken("colors",  "primaryDefault");
  const textSecondary = useToken("colors", "textSecondary");
  const [backgroundChatUser, backgroundChatProfessional, iconColor] = useToken("colors", [
    "backgroundChatUser",
    "backgroundChatProfessional",
    "iconColor"
  ]);

  const openDocument = async (uri: string) => {
    try {
      const supported = await Linking.canOpenURL(uri);
      if (supported) {
        await Linking.openURL(uri);
        return;
      }

      const canOpenSettings = typeof (Linking as any).openSettings === "function";

      if (canOpenSettings) {
        Alert.alert(
          "Não foi possível abrir o documento",
          "Deseja abrir as configurações do dispositivo para verificar permissões ou instalar um app compatível?",
          [
            { text: "Cancelar", style: "cancel" },
            { text: "Abrir configurações", onPress: () => (Linking as any).openSettings() },
          ]
        );
      } else {
        Alert.alert(
          "Não foi possível abrir o documento",
          "Verifique se você possui um app compatível instalado."
        );
      }
    } catch (error) {
      console.error("Erro ao tentar abrir o documento:", error);
      Alert.alert("Erro", "Ocorreu um erro ao tentar abrir o documento.");
    }
  };

  return (
    <VStack mb="$3" mt={isFirst ? "$2" : "$0"}>
      <HStack justifyContent={isLoggedUser ? "flex-end" : "flex-start"}>
        <Box
          bgColor={isLoggedUser ? "$backgroundChatUser" : "$backgroundChatProfessional"}
          px="$4"
          py="$2"
          rounded={20}
          maxWidth="85%"
          borderBottomRightRadius={isLoggedUser ? 0 : 20}
          borderBottomLeftRadius={isLoggedUser ? 20 : 0}
          position="relative"
          flexDirection="row"
        >
          <Box>
            {image && (
              <Image
                source={{ uri: image }}
                width={150}
                height={150}
                alt="image"
              />
            )}

            {document && (
              <Pressable onPress={() => openDocument(document)}>
                <HStack alignItems="center" gap="$2">
                  <Icon as={FileText} size="sm" color="$iconColor" />
                  <Text
                    color="$blue500"
                    fontFamily="$heading"
                    fontWeight="$bold"
                    size="md"
                    numberOfLines={1}
                  >
                    {decodeURIComponent(document.split("/").pop() || "documento")}
                  </Text>
                </HStack>
              </Pressable>
            )}

            <HStack maxWidth="$full">
              <MessageText content={content} rightSpace={widthOfTimeContainer} />
            </HStack>
          </Box>

          <Box position="absolute" right="$4" bottom="$2">
            <HStack gap="$1" flexShrink={0}>
              <Text fontSize={11.5} letterSpacing="$sm">
                {formatTime(createdAt)}
              </Text>

              {isLoggedUser &&
                (read || !!deliveredAt ? (
                  <Read
                    width={15}
                    height={15}
                    stroke={read ? primaryDefaultHex : textSecondary}
                    style={{ marginTop: 2 }}
                  />
                ) : (
                  <Icon as={Check} size="xs" color="$iconColor" style={{ marginTop: 2 }} />
                ))}
            </HStack>
          </Box>
        </Box>
      </HStack>
    </VStack>
  );
};
