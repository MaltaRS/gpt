import {HStack, VStack, Text, Image, useToken} from "@/gluestackComponents";
import { Copy, Check } from "lucide-react-native";
import React, { useState } from "react";
import { ScrollView } from "react-native";

// @ts-ignore
import PixLogo from "@/assets/images/PixLogo.png";
import { Description, Title } from "../typography";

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
                borderColor="$trueGray200"
                bgColor="$warmGray50"
                alignItems="center"
                gap="$2"
                w="100%"
            >
                <HStack alignItems="center" justifyContent="center" mb={2}>
                    <Check
                        size={64}
                        color="$emerald500"
                        style={{ marginRight: 8 }}
                    />
                </HStack>
                <Title>
                    Pagamento realizado com sucesso!
                </Title>
            </VStack>
        );
    }

    return (
        <VStack
            mt="$4"
            p="$4"
            borderRadius={12}
            borderWidth={1}
            borderColor="$trueGray200"
            bgColor="$warmGray50"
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
            <Title>
                Aguardando pagamento
            </Title>
            <Text color="$black" size="md" textAlign="center" px="$2">
                Copie o código Pix abaixo e cole no seu aplicativo bancário para
                concluir o pagamento.
            </Text>
            <HStack
                mt="$2"
                p="$2"
                borderRadius={8}
                borderWidth={1}
                borderColor="$trueGray200"
                bgColor="$white"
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
                        color="$black"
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
                        color="$emerald500"
                        style={{ marginLeft: 8 }}
                    />
                ) : (
                    <Copy
                        size={22}
                        color="$emerald500"
                        style={{ marginLeft: 8 }}
                        onPress={handleCopy}
                    />
                )}
            </HStack>
            <Description textAlign="center" mt="$2">
                Finalize o pagamento em até 30 minutos para garantir o envio da
                mensagem.
            </Description>
        </VStack>
    );
};