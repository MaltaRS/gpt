import { View, Image, Share, Alert } from "react-native";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import {
    Text,
    Heading,
    VStack,
    HStack,
    ScrollView,
    ButtonText,
    Pressable,
    Box,
    Badge,
    Center,
} from "@/gluestackComponents";
import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";
import { Button } from "@/components/ui/Button";
import { useTranslation } from "react-i18next";

import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import AntDesign from '@expo/vector-icons/AntDesign';

import {
  QrCodeSvg,
  plainRenderer,
} from 'react-native-qr-svg';
import { 
    Share2, 
    Copy, 
    Gift, 
    QrCode, 
    Users, 
    Sparkles,
    Heart,
    Star
} from "lucide-react-native";

export default function SharedDimberScreen() {
    const { t } = useTranslation();
    const codigoIndicacao = "979848389";
    const router = useRouter();
    const SIZE = 170;
    const CONTENT = "https//www.dimber.io/" + codigoIndicacao;

    const copiarCodigo = async () => {
        await Clipboard.setStringAsync(codigoIndicacao);
        Alert.alert(t("invite.copiedTitle"), t("invite.copiedMessage"));
    };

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
            <VStack flex={1} >
                <HeaderContainer title={t("invite.header")} />
                    <VStack px="$4" py="$16" space="xl" width="100%" >
                        
                        {/* Hero Section */}
                        <VStack alignItems="center" space="lg">
                            {/* Ícone Principal com Background Gradient */}
                            <Box
                                bg="$blue50"
                                borderRadius="$full"
                                p="$6"
                                position="relative"
                            >
                                <Gift size={48} color="#00A8FF" />
                                {/* Sparkle decorativo */}
                                <Box position="absolute" top="$1" right="$1">
                                    <Sparkles size={16} color="#F59E0B" />
                                </Box>
                            </Box>

                            {/* Título Principal */}
                            <VStack alignItems="center" space="sm" maxWidth="$80">
                                <Text 
                                    fontSize="$2xl" 
                                    color="$gray900"
                                    textAlign="center"
                                    lineHeight="$2xl"
                                    fontFamily="$Inter_700Bold"

                                >
                                    Compartilhe o Dimber com seus amigos
                                </Text>
                                <Text 
                                    fontSize="$md" 
                                    color="$gray600"
                                    textAlign="center"
                                    lineHeight="$md"
                                    fontFamily="$Inter_400Regular"

                                >
                                    Convide seus amigos para uma nova forma de se comunicar. 
                                </Text>
                            </VStack>
                        </VStack>

                        {/* Card do QR Code */}
                        <Box
                            bg="$white"
                            borderRadius="$2xl"
                            p="$6"
                   
                            borderWidth={1}
                            borderColor="$gray100"
                        >
                            <VStack alignItems="center" space="lg">
                                {/* QR Code com decoração */}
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
                                        bottom="$-12"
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
                                            <Text fontSize="$xs" color="$white" fontWeight="$semibold">
                                                Escaneie
                                            </Text>
                                        </Badge>
                                    </Box>
                                </Box>

                            </VStack>
                        </Box>
                    </VStack>

                        <VStack position="absolute" bottom={0}left={0} right={0} backgroundColor="$white" p="$3" pb="$6" >

                            <Button
                                size="lg"
                                variant="solid"
                                action="primary"
                                onPress={compartilharCodigo}
                            >
                                <HStack alignItems="center" >
                                    <AntDesign name="sharealt" size={18} color="white" />
                                    <ButtonText 
                                      textAlign="center"
                                      fontFamily="$Inter_600SemiBold"
                                      fontSize="$lg"
                                      lineHeight={24}
                                      letterSpacing={0.2}
                                    >
                                        {t("Share Code")}
                                    </ButtonText>
                                  </HStack>
                            </Button>
                            
                        </VStack>
                
            </VStack>
        </BaseContainer>
    );
}
