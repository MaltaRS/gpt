import { useToken } from "@gluestack-style/react";
import { Share } from "react-native";
import { useEffect, useState } from "react";
import { VStack, HStack, ButtonText, Box, Badge, Icon } from "@/gluestackComponents";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "react-i18next";

import AntDesign from "@expo/vector-icons/AntDesign";

import { QrCodeSvg, plainRenderer } from "react-native-qr-svg";
import { Gift, Sparkles } from "lucide-react-native";
import { Paragraph, Title } from "@/components/typography";
import { GenerateInvitation } from "@/connection/invite/InviteConnection";

export default function SharedDimberScreen() {
  // Só precisamos do hex para RN puro (AntDesign)
  const [white] = useToken("colors", ["white"]);

  const { t } = useTranslation();
  const [codigoIndicacao, setCodigoIndicacao] = useState("");
  const SIZE = 170;
  const CONTENT = `https://dimber.io/${codigoIndicacao}`;

  useEffect(() => {
    let isMounted = true;
    const loadOrCreateInvite = async () => {
      try {
        const invite = await GenerateInvitation();
        if (isMounted && invite?.code) setCodigoIndicacao(invite.code);
      } catch (error) {
        console.error(t("invite.loadCreateError"), error);
      }
    };
    loadOrCreateInvite();
    return () => {
      isMounted = false;
    };
  }, []);

  const compartilharCodigo = async () => {
    try {
      await Share.share({
        message: t("invite.shareMessage", { codigoIndicacao }),
      });
    } catch (error) {
      console.error(t("invite.shareError"), error);
    }
  };

  return (
    <BaseContainer>
      <VStack flex={1}>
        <HeaderContainer title={t("invite.header")} />
        <VStack px="$4" py="$16" gap="$6" width="100%">
          <VStack alignItems="center" gap="$6">
            <Box bg="$blue50" borderRadius="$full" p="$6" position="relative">
              {/* Ícones lucide via Gluestack Icon com tokens */}
              <Icon as={Gift} size="xl" color="$primaryDefault" />
              <Box position="absolute" top="$1" right="$1">
                <Icon as={Sparkles} size="xs" color="$amber500" />
              </Box>
            </Box>

            <VStack alignItems="center" gap="$2" maxWidth="$80">
              <Title size="2xl" textAlign="center">
                {t("invite.mainTitle")}
              </Title>
              <Paragraph textAlign="center">{t("invite.description")}</Paragraph>
            </VStack>
          </VStack>

          <Box
            bg="$background0"
            borderRadius="$2xl"
            p="$6"
            borderWidth={1}
            borderColor="$gray200"
          >
            <VStack alignItems="center" space="lg" borderRadius="$xl" >
              <Box
                bg="$gray50"
                borderRadius="$xl"
                p="$4"
                borderWidth={2}
                borderColor="$blue100"
                position="relative"
              >
                <QrCodeSvg renderer={plainRenderer} value={CONTENT} frameSize={SIZE} />
                <Box
                  position="absolute"
                  bottom="-$4"
                  alignSelf="center"
                  left="50%"
                  transform={[{ translateX: 10 }]}
                >
                  <Badge
                    size="sm"
                    variant="solid"
                    bg="$primaryDefault"
                    borderRadius="$full"
                    px="$3"
                    py="$1"
                  >
                    <Paragraph size="xs" color="$white">
                      {t("invite.scanText")}
                    </Paragraph>
                  </Badge>
                </Box>
              </Box>
            </VStack>
          </Box>
        </VStack>

        <VStack position="absolute" bottom={0} left={0} right={0} p="$3" pb="$6">
          <Button variant="solid" action="primary" onPress={compartilharCodigo}>
            <HStack alignItems="center" gap="$2">
              <Icon as={AntDesign}  name="sharealt" size={18} color="$white" />
              <ButtonText>{t("invite.shareCode")}</ButtonText>
            </HStack>
          </Button>
        </VStack>
      </VStack>
    </BaseContainer>
  );
}
