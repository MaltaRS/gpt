import { Linking } from "react-native";
import { VStack, HStack, Pressable, useToken } from "@/gluestackComponents";
import TitleInfo from "@/components/ui/TitleInfo";

import Linkedin from "@/assets/icons/socialIcons/linkedin.svg";
import Instagram from "@/assets/icons/socialIcons/instagram.svg";
import Facebook from "@/assets/icons/socialIcons/facebook.svg";
import Twitter from "@/assets/icons/socialIcons/x.svg";
import Youtube from "@/assets/icons/socialIcons/youtube.svg";
import Tiktok from "@/assets/icons/socialIcons/tiktok.svg";

const socialNetworks = [
  { name: "Facebook",  colorToken: "indigo700",  Icon: Facebook },
  { name: "Instagram", colorToken: "pink600",    Icon: Instagram },
  { name: "TikTok",    colorToken: "black",      Icon: Tiktok },
  { name: "YouTube",   colorToken: "red600",     Icon: Youtube },
  { name: "LinkedIn",  colorToken: "primaryDark",Icon: Linkedin },
  { name: "Twitter",   colorToken: "lightBlue500", Icon: Twitter },
];

interface SocialLinksProps {
  links?: { name: string; url: string }[];
}

export const SocialLinks: React.FC<SocialLinksProps> = ({ links = [] }) => {
  // Resolva todos os tokens que usará
  const [
    indigo700,
    pink600,
    black,
    red600,
    primaryDark,
    lightBlue500,
    background100
  ] = useToken("colors", [
    "indigo700",
    "pink600",
    "black",
    "red600",
    "primaryDark",
    "lightBlue500",
    "background100",
  ]);

  // Mapa nome-do-token -> hex
  const colorMap: Record<string, string> = {
    indigo700,
    pink600,
    black,
    red600,
    primaryDark,
    lightBlue500,
  };

  const handleSocialPress = async (url: string) => {
    if (!url) return;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) Linking.openURL(url);
    } catch {}
  };

  return (
    <VStack>
      <VStack gap="$4">
        <TitleInfo title="Social" />
        <HStack flexWrap="wrap" gap="$4">
          {Array.isArray(links) &&
            links.map((link, idx) => {
              const meta = socialNetworks.find(s => s.name === link.name);
              if (!meta) return null;
              const Icon = meta.Icon;
              const fill = colorMap[meta.colorToken] ?? black;

              return (
                <Pressable
                  key={`${link.name}-${idx}`}
                  onPress={() => handleSocialPress(link.url)}
                  bg="$background100"
                  p="$3"
                  borderRadius="$lg"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Icon width={18} height={18} color={fill} />
                </Pressable>
              );
            })}
        </HStack>
      </VStack>
    </VStack>
  );
};
