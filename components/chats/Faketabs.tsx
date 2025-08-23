import { useState } from "react";

import { useRouter } from "expo-router";

import { Box, HStack, Pressable } from "@/gluestackComponents";

import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";

import { findFirstEligibleConversation } from "@/connection/conversations/ConversationConnection";

import { toast } from "burnt";

export const FakeTabs = () => {
    const router = useRouter();

    const [isLoading, setIsLoading] = useState(false);

    const handleLogoPress = async () => {
        if (isLoading) return;

        try {
            setIsLoading(true);
            const firstConversation = await findFirstEligibleConversation();

            if (firstConversation) {
                router.push(`/(conversations)/${firstConversation.id}`);
            } else {
                toast({
                    title: "Nenhuma conversa disponível",
                    message: "Nenhuma conversa encontrada",
                    haptic: "error",
                    duration: 3000,
                });
            }
        } catch (error) {
            console.error("Erro ao buscar primeira conversa:", error);
            toast({
                title: "Erro ao buscar primeira conversa",
                message: "Erro ao buscar primeira conversa",
                haptic: "error",
                duration: 3000,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box position="absolute" bottom={0} left={0} right={0} zIndex={10}>
            <HStack
                py="$2"
                px="$8"
                height={56}
                borderTopStartRadius={16}
                borderTopEndRadius={16}
                bg="$white"
                elevation={12}
                sx={{
                    shadowColor: "#000",
                    shadowOffset: {
                        width: 0,
                        height: 2,
                    },
                    shadowOpacity: 0.25,
                    shadowRadius: 3.84,
                }}
                alignItems="center"
                justifyContent="center"
                position="relative"
            >
                <Box
                    position="absolute"
                    top={0}
                    left="$1/2"
                    transform={[
                        {
                            translateX: "-6%",
                        },
                    ]}
                    elevation={120}
                    bg="$gray100"
                    h={36}
                    w={72}
                    borderBottomLeftRadius="$full"
                    borderBottomRightRadius="$full"
                />
                <Pressable
                    mt="-$16"
                    bgColor="$primaryDefault"
                    rounded="$full"
                    w={56}
                    h={56}
                    elevation={120}
                    alignItems="center"
                    justifyContent="center"
                    onPress={handleLogoPress}
                    disabled={isLoading}
                >
                    <DimberLogoWhite width={32} height={32} />
                </Pressable>
            </HStack>
        </Box>
    );
};
