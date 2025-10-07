import { useState } from "react";

import { Alert } from "react-native";

import { Paragraph, Label } from "@/components/typography";

import { useRouter } from "expo-router";

import SimpleLineIcons from "@expo/vector-icons/SimpleLineIcons";
import {
    VStack,
    ScrollView,
    Box,
    Input,
    InputField,
    InputIcon,
    InputSlot,
} from "@/gluestackComponents";

import { BaseContainer } from "@/components/ui/BaseContainer";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateProfile } from "@/connection/auth/UserConnection";
import { useAuth } from "@/Context/AuthProvider";

import { toast } from "burnt";
import { HeaderEdit } from "@/components/ui/HeaderEdit";

import FontAwesome6 from "@expo/vector-icons/FontAwesome6";

// ===== Cor única (monocromática) =====
const ICON_COLOR = "#000"; // Altere para qualquer cor

type SocialIcon = {
    name: string;
    renderIcon: (props: { size: number; color: string }) => JSX.Element;
};

const socialNetworks: SocialIcon[] = [
    {
        name: "Facebook",
        renderIcon: ({ size, color }) => (
            <SimpleLineIcons name="social-facebook" size={size} color={color} />
        ),
    },
    {
        name: "Instagram",
        renderIcon: ({ size, color }) => (
            <FontAwesome6 name="instagram" size={size} color={color} />
        ),
    },
    {
        name: "TikTok",
        renderIcon: ({ size, color }) => (
            <FontAwesome6 name="tiktok" size={size} color={color} />
        ),
    },
    {
        name: "YouTube",
        renderIcon: ({ size, color }) => (
            <SimpleLineIcons name="social-youtube" size={size} color={color} />
        ),
    },
    {
        name: "LinkedIn",
        renderIcon: ({ size, color }) => (
            <SimpleLineIcons name="social-linkedin" size={size} color={color} />
        ),
    },
    {
        name: "Twitter",
        renderIcon: ({ size, color }) => (
            <FontAwesome6 name="x-twitter" size={size} color={color} />
        ),
    },
];

const getBaseUrl = (socialName: string): string => {
    switch (socialName) {
        case "Facebook":
            return "https://www.facebook.com/";
        case "Instagram":
            return "https://www.instagram.com/";
        case "TikTok":
            return "https://www.tiktok.com/@";
        case "YouTube":
            return "https://www.youtube.com/@";
        case "LinkedIn":
            return "https://www.linkedin.com/in/";
        case "Twitter":
            return "https://x.com/";
        default:
            return "";
    }
};

const SocialScreen = () => {
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const [socialLinks, setSocialLinks] = useState(
        socialNetworks.map((network) => ({
            ...network,
            url:
                (Array.isArray(user?.links)
                    ? user.links.find((link) => link.name === network.name)?.url
                    : undefined) || "",
        })),
    );

    const { mutate: updateUserProfile, isPending } = useMutation({
        mutationFn: updateProfile,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authenticatedUser"] });
            router.back();
            toast({
                title: "Redes sociais atualizadas com sucesso",
                duration: 3000,
            });
        },
        onError: () => {
            Alert.alert(
                "Erro",
                "Não foi possível atualizar suas redes sociais.",
            );
        },
    });

    const handleSave = () => {
        const validLinks = socialLinks.filter((link) => link.url.trim() !== "");

        const invalidLink = validLinks.find((link) => {
            const trimmedUrl = link.url.trim().toLowerCase();
            const expectedBase = getBaseUrl(link.name).toLowerCase();
            return !trimmedUrl.startsWith(expectedBase);
        });

        if (invalidLink) {
            toast({
                title: `URL inválida em ${invalidLink.name}`,
                duration: 3000,
            });
            return;
        }

        const links = validLinks.map((link) => ({
            name: link.name,
            url: link.url.trim(),
        }));

        updateUserProfile({ links });
    };

    const updateSocialLink = (index: number, url: string) => {
        const updatedLinks = [...socialLinks];
        updatedLinks[index].url = url;
        setSocialLinks(updatedLinks);
    };

    return (
        <BaseContainer>
            <VStack flex={1}>
                <HeaderEdit
                    isLoading={isPending}
                    title="Social"
                    backButton={{
                        onPress: () => router.back(),
                    }}
                    saveButton={{
                        text: "Salvar",
                        onPress: handleSave,
                    }}
                />

                <Paragraph mt="$6" mb="$4">
                    Conecte suas redes sociais para aumentar sua visibilidade e
                    facilitar o acesso ao seu conteúdo.
                </Paragraph>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{
                        paddingBottom: 20,
                    }}
                >
                    <VStack space="lg">
                        {socialLinks.map((social, index) => {
                            return (
                                <Box key={social.name}>
                                    <Label size="md" mb="$2">
                                        {social.name}
                                    </Label>
                                    <Input
                                        size="xl"
                                        borderWidth={0.7}
                                        height="$12"
                                        borderColor="$background300"
                                        borderRadius={8}
                                    >
                                        <InputSlot
                                            alignItems="center"
                                            justifyContent="center"
                                            pl="$3"
                                        >
                                            <InputIcon>
                                                {social.renderIcon({
                                                    size: 23,
                                                    color: ICON_COLOR,
                                                })}
                                            </InputIcon>
                                        </InputSlot>
                                        <InputField
                                            pl="$3"
                                            fontFamily="$Inter_300Light"
                                            fontSize="$md"
                                            placeholder={
                                                getBaseUrl(social.name) +
                                                "seu-perfil"
                                            }
                                            value={social.url}
                                            onChangeText={(text) =>
                                                updateSocialLink(index, text)
                                            }
                                        />
                                    </Input>
                                </Box>
                            );
                        })}
                    </VStack>
                </ScrollView>
            </VStack>
        </BaseContainer>
    );
};

export default SocialScreen;
