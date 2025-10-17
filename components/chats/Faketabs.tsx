import { useState } from "react";

import { useRouter, useSegments } from "expo-router";

import {Box, HStack, Pressable, useToken} from "@/gluestackComponents";

import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";

import { findFirstEligibleConversation } from "@/connection/conversations/ConversationConnection";

import { NoConversationModal } from "@/components/ui/NoConversationModal";
import { useAudioPlayerHook } from "@/utils/useAudioPlayer";
import { useSettings } from "@/hooks/SettingsHook";

export const FakeTabs = () => {
    const router = useRouter();
    const segments = useSegments();
    const { settings } = useSettings();
    const { playMessageAudio } = useAudioPlayerHook();

    const [isLoading, setIsLoading] = useState(false);
    const [showNoConversationModal, setShowNoConversationModal] =
        useState(false);

    const handleLogoPress = async () => {
        if (isLoading) return;

        try {
            setIsLoading(true);

            if (
                settings?.customSettings?.sound?.notificationReadSound !== false
            ) {
                await playMessageAudio();
            }

            const firstConversation = await findFirstEligibleConversation();

            if (firstConversation) {
                const segmentsArray = segments as string[];
                const currentConversationId =
                    segmentsArray[segmentsArray.length - 1];
                const isInSameConversation =
                    segmentsArray.includes("(conversations)") &&
                    currentConversationId === String(firstConversation.id);

                if (!isInSameConversation) {
                    router.push(`/(conversations)/${firstConversation.id}`);
                }
            } else {
                setShowNoConversationModal(true);
            }
        } catch (error) {
            console.error("Erro ao buscar primeira conversa:", error);
            setShowNoConversationModal(true);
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
                bg="$background0"
                elevation={12}
                sx={{
                    shadowColor: "$black",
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
            <NoConversationModal
                isOpen={showNoConversationModal}
                onClose={() => setShowNoConversationModal(false)}
            />
        </Box>
    );
};
