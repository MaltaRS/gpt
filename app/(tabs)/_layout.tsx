import { useState } from "react";

import {
    Tabs,
    TabList,
    TabTrigger,
    TabSlot,
    TabTriggerProps,
} from "expo-router/ui";
import { useToken } from "@/gluestackComponents"; 

import { useRouter, useSegments } from "expo-router";


import { Box, HStack, Pressable } from "@/gluestackComponents";

import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";

import { useAuth } from "@/Context/AuthProvider";

import { useKeyboardVisibility } from "@/hooks/KeyboardVisibilityHook";

import { findFirstEligibleConversation } from "@/connection/conversations/ConversationConnection";

import { TabButton } from "@/components/tabs/TabButton";
import { NoConversationModal } from "@/components/ui/NoConversationModal";
import { useAudioPlayerHook } from "@/utils/useAudioPlayer";
import { useSettings } from "@/hooks/SettingsHook";

export type TabName = "chats" | "explore" | "wallet" | "config";

export type TabProps = {
    name: TabName;
    href: TabTriggerProps["href"];
};

export default function TabLayout() {
    const router = useRouter();
    const { user } = useAuth();
    const segments = useSegments();
    const isKeyboardVisible = useKeyboardVisibility();
    const { settings } = useSettings();
    const background100 = useToken("colors", "background100");

    const [isLoading, setIsLoading] = useState(false);

    const [showNoConversationModal, setShowNoConversationModal] =
        useState(false);
    const { playMessageAudio } = useAudioPlayerHook();

    const tabs: TabProps[] = [
        {
            name: "explore",
            href: "/explore",
        },
        {
            name: "chats",
            href: "/chats",
        },
        {
            name: "chats",
            href: "/",
        },
        {
            name: "wallet",
            href: "/wallet",
        },
        {
            name: "config",
            href: "/config",
        },
    ];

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
        <Tabs  >
            <TabSlot />
            <TabList asChild>
                <HStack
                    py="$2"
                    px="$8"
                    bg="$surface"
                    elevation={12}
                    sx={{
                        shadowColor: "$black",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.25,
                        shadowRadius: 3.84,
                    }}
                    alignItems="center"
                    position="relative"
                    display={isKeyboardVisible ? "none" : "flex"}
                >
                    <Box
                        position="absolute"
                        top={0}
                        left="$1/2"
                        transform={[{ translateX: "-6%" }]}
                        elevation={120}
                        bg="#00000010"
                        h={36}
                        w={72}
                        borderBottomLeftRadius="$full"
                        borderBottomRightRadius="$full"
                    />
                    {tabs.map((tab, i) =>
                        i === 2 ? (
                            <Pressable
                                key={i}
                                mt="-$16"
                                bgColor="$primaryDefault"
                                rounded="$full"
                                w={56}
                                h={56}
                                alignItems="center"
                                justifyContent="center"
                                onPress={handleLogoPress}
                                disabled={isLoading}
                                // Remova as propriedades de sombra e elevação fixas daqui
                                // elevation={120}
                                // shadowColor="$background400"
                                // shadowOffset={{ width: 0, height: 3 }}
                                // shadowOpacity={0.15}
                                // shadowRadius={4}
                                style={({ pressed }) => [
                                    {
                                        // Estilos base que não mudam
                                        elevation: 120, // Elevação padrão
                                        shadowColor: "$background400",
                                        shadowOffset: { width: 0, height: 3 },
                                        shadowOpacity: 0.15,
                                        shadowRadius: 4,
                                    },
                                    pressed && {
                                        // Estilos que aplicam o efeito de brilho quando pressionado
                                        elevation: 150, // Aumenta a elevação para um efeito de "salto" (apenas Android)
                                        shadowOpacity: 0.3, // Aumenta a opacidade da sombra para um brilho mais forte
                                        shadowRadius: 8,    // Aumenta o raio da sombra para espalhar o brilho
                                        // Opcional: uma leve escala para um feedback tátil
                                        transform: [{ scale: 0.98 }],
                                        // Opcional: uma cor de fundo ligeiramente mais clara para simular brilho
                                        // backgroundColor: "#FFD700", // Exemplo de cor mais clara
                                    },
                                ]}
                            >
                                <DimberLogoWhite width={32} height={32} />
                            </Pressable>

                        ) : (
                            <TabTrigger
                                key={i}
                                name={tab.name}
                                href={tab.href}
                                asChild
                            >
                                <TabButton icon={tab.name} user={user} />
                            </TabTrigger>
                        ),
                    )}
                </HStack>
            </TabList>
            <NoConversationModal
                isOpen={showNoConversationModal}
                onClose={() => setShowNoConversationModal(false)}
            />
        </Tabs>
    );
}
