import { HStack, VStack, Text, Image } from "@/gluestackComponents";
import { Copy, Check } from "lucide-react-native";
import React, { useState } from "react";
import { ScrollView } from "react-native";

// @ts-ignore
import PixLogo from "@/assets/images/PixLogo.png";

interface PixPaymentCardProps {
    pixKey: string;
    onCopy: () => void;
    confirmed?: boolean;
}

export const PixPaymentCard: React.FC<PixPaymentCardProps> = ({
    pixKey,
    onCopy,
    confirmed = false,
}) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        onCopy();
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
    };

    if (confirmed) {
        return (
            <VStack
                mt="$4"
                p="$4"
                borderRadius={12}
                borderWidth={1}
                borderColor="#E0E0E0"
                bgColor="#F9F9F9"
                alignItems="center"
                gap="$2"
                w="100%"
            >
                <HStack alignItems="center" justifyContent="center" mb={2}>
                    <Check
                        size={64}
                        color="#00B686"
                        style={{ marginRight: 8 }}
                    />
                </HStack>
                <Text
                    fontFamily="$heading"
                    color="#00B686"
                    fontSize={22}
                    textAlign="center"
                    fontWeight="bold"
                >
                    Pagamento realizado com sucesso!
                </Text>
            </VStack>
        );
    }

    return (
        <VStack
            mt="$4"
            p="$4"
            borderRadius={12}
            borderWidth={1}
            borderColor="#E0E0E0"
            bgColor="#F9F9F9"
            alignItems="center"
            gap="$2"
            w="100%"
        >
            <HStack alignItems="center" justifyContent="center" mb={2}>
                <Image
                    source={PixLogo}
                    width={124}
                    height={52}
                    style={{ marginRight: 8, resizeMode: "contain" }}
                    alt="Pix Logo"
                />
            </HStack>
            <Text
                fontFamily="$heading"
                color="#000"
                fontSize={19}
                textAlign="center"
            >
                Aguardando pagamento
            </Text>
            <Text color="$black" size="md" textAlign="center" px="$2">
                Copie o código Pix abaixo e cole no seu aplicativo bancário para
                concluir o pagamento.
            </Text>
            <HStack
                mt="$2"
                p="$2"
                borderRadius={8}
                borderWidth={1}
                borderColor="#E0E0E0"
                bgColor="#FFF"
                w="100%"
                alignItems="center"
                justifyContent="space-between"
            >
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ flex: 1 }}
                    contentContainerStyle={{ flexGrow: 1 }}
                >
                    <Text
                        selectable
                        size="lg"
                        color="#000"
                        textAlign="left"
                        py="$1"
                        numberOfLines={1}
                        ellipsizeMode="middle"
                        style={{ minWidth: 0 }}
                    >
                        {pixKey}
                    </Text>
                </ScrollView>
                {copied ? (
                    <Check
                        size={22}
                        color="#00B686"
                        style={{ marginLeft: 8 }}
                    />
                ) : (
                    <Copy
                        size={22}
                        color="#00B686"
                        style={{ marginLeft: 8 }}
                        onPress={handleCopy}
                    />
                )}
            </HStack>
            <Text color="$black" fontSize={15} textAlign="center" mt="$2">
                Finalize o pagamento em até 30 minutos para garantir o envio da
                mensagem.
            </Text>
        </VStack>
    );
};
