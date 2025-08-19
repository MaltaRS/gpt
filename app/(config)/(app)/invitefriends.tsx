import { Share } from "react-native";
import { useEffect, useState } from "react";
import { VStack, HStack, ButtonText, Box, Badge } from "@/gluestackComponents";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "react-i18next";

import AntDesign from "@expo/vector-icons/AntDesign";

import { QrCodeSvg, plainRenderer } from "react-native-qr-svg";
import { Gift, Sparkles } from "lucide-react-native";
import { Paragraph, Title } from "@/components/typography";
import {
    GetMyInvitations,
    GenerateInvitation,
} from "@/connection/invite/InviteConnection";

export default function SharedDimberScreen() {
    const { t } = useTranslation();
    const [codigoIndicacao, setCodigoIndicacao] = useState("");
    const SIZE = 170;
    const CONTENT = `https://dimber.io/${codigoIndicacao}`;

    useEffect(() => {
        let isMounted = true;
        const loadOrCreateInvite = async () => {
            try {
                const invitations = await GetMyInvitations();
                // Prefer permanent invite when available
                const permanent = invitations?.find((i) => i.isPermanent);
                let invite = permanent || invitations?.[0];
                if (!invite) {
                    invite = await GenerateInvitation();
                }
                if (isMounted && invite?.code) {
                    setCodigoIndicacao(invite.code);
                }
            } catch (error) {
                console.error("Erro ao carregar/criar convite:", error);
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
                message: `Use meu código de indicação para obter benefícios no Dimber: https://dimber.io/${codigoIndicacao}`,
            });
        } catch (error) {
            console.error("Erro ao compartilhar:", error);
        }
    };

    return (
        <BaseContainer>
            <VStack flex={1}>
                <HeaderContainer title={t("invite.header")} />
                <VStack px="$4" py="$16" gap="$6" width="100%">
                    <VStack alignItems="center" gap="$6">
                        <Box
                            bg="$blue50"
                            borderRadius="$full"
                            p="$6"
                            position="relative"
                        >
                            <Gift size={48} color="#00A8FF" />
                            <Box position="absolute" top="$1" right="$1">
                                <Sparkles size={16} color="#F59E0B" />
                            </Box>
                        </Box>

                        <VStack alignItems="center" gap="$2" maxWidth="$80">
                            <Title size="2xl" textAlign="center">
                                {" "}
                                Compartilhe o Dimber com seus amigos
                            </Title>
                            <Paragraph textAlign="center">
                                Convide seus amigos para uma nova forma de se
                                comunicar.
                            </Paragraph>
                        </VStack>
                    </VStack>

                    <Box
                        bg="$white"
                        borderRadius="2xl"
                        p="$6"
                        borderWidth={1}
                        borderColor="$gray100"
                    >
                        <VStack alignItems="center" space="lg">
                            <Box
                                bg="$gray50"
                                borderRadius="$xl"
                                p="$4"
                                borderWidth={2}
                                borderColor="$blue100"
                                position="relative"
                            >
                                <QrCodeSvg
                                    renderer={plainRenderer}
                                    value={CONTENT}
                                    frameSize={SIZE}
                                />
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
                                        <Paragraph size="xs" color="white">
                                            Escaneie
                                        </Paragraph>
                                    </Badge>
                                </Box>
                            </Box>
                        </VStack>
                    </Box>
                </VStack>

                <VStack
                    position="absolute"
                    bottom={0}
                    left={0}
                    right={0}
                    backgroundColor="$white"
                    p="$3"
                    pb="$6"
                >
                    <Button
                        variant="solid"
                        action="primary"
                        onPress={compartilharCodigo}
                    >
                        <HStack alignItems="center" gap="$2">
                            <AntDesign
                                name="sharealt"
                                size={18}
                                color="white"
                            />
                            <ButtonText>{t("Share Code")}</ButtonText>
                        </HStack>
                    </Button>
                </VStack>
            </VStack>
        </BaseContainer>
    );
}
