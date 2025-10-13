import { Linking } from "react-native";

import {VStack, HStack, Text, Pressable, Box, useToken} from "@/gluestackComponents";

import TitleInfo from "@/components/ui/TitleInfo";

import Linkedin from "@/assets/icons/socialIcons/linkedin.svg";
import Instagram from "@/assets/icons/socialIcons/instagram.svg";
import Facebook from "@/assets/icons/socialIcons/facebook.svg";
import Twitter from "@/assets/icons/socialIcons/x.svg";
import Youtube from "@/assets/icons/socialIcons/youtube.svg";
import Tiktok from "@/assets/icons/socialIcons/tiktok.svg";

const socialNetworks = [
    { name: "Facebook", icon: "facebook", color: "$indigo700" },
    { name: "Instagram", icon: "instagram", color: "$pink600" },
    { name: "TikTok", icon: "music", color: "$black" },
    { name: "YouTube", icon: "youtube", color: "$red600" },
    { name: "LinkedIn", icon: "linkedin", color: "$primaryDark" },
    { name: "Twitter", icon: "twitter", color: "$lightBlue500" },
];

interface SocialLinksProps {
    links?: { name: string; url: string }[];
}

export const SocialLinks: React.FC<SocialLinksProps> = ({ links = [] }) => {
    const handleSocialPress = (url: string) => {
        if (!url) return;
        Linking.openURL(url);
    };

    return (
        <VStack>
            <VStack gap="$4" >
            <TitleInfo title="Social" />

                <HStack flexWrap="wrap" gap="$4">
                    {links != null &&
                        Array.isArray(links) &&
                        links.map((link, index) => {
                            const social = socialNetworks.find(
                                (s) => s.name === link.name,
                            );
                            if (!social) return null;

                            const Icon =
                                {
                                    Facebook: Facebook,
                                    Instagram: Instagram,
                                    TikTok: Tiktok,
                                    YouTube: Youtube,
                                    LinkedIn: Linkedin,
                                    Twitter: Twitter,
                                }[social.name] ?? null;

                            return (
                                <Pressable
                                    key={index}
                                    onPress={() => handleSocialPress(link.url)}
                                    bg="$background100"
                                    p="$3"
                                    borderRadius="$lg"
                                    alignItems="center"
                                    justifyContent="center"
                                >
                                    {Icon && <Icon width={18} height={18} />}
                                </Pressable>
                            );
                        })}
                </HStack>
            </VStack>
        </VStack>
    );
};