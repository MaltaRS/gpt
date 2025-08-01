import { useState, useEffect } from "react";

import { Image, Share, Alert, StyleSheet, Animated } from "react-native";

import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";

import { useMutation } from "@tanstack/react-query";

import {
    Text,
    Heading,
    VStack,
    HStack,
    ScrollView,
    ButtonText,
    Pressable,
    Box
} from "@/gluestackComponents";

import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";
import { Button } from "@/components/ui/Button";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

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





// @ts-ignore
import iconQRCode from "@/assets/images/iconqrcode.png";

// @ts-ignore
import iconGift from "@/assets/images/icongift.png";
import { Colors } from "@/constants/Colors";


import {
    GenerateInvitation,
    GetMyInvitations,
    GetInviteStats,
    IInvitation,
    InviteStats,
} from "@/connection/invite/InviteConnection";

export default function SharedDimberScreen() {
    const [referralCode, setReferralCode] = useState("");
    const [fadeAnim] = useState(new Animated.Value(0));
    const [cooldown, setCooldown] = useState(0);
    const [myInvitations, setMyInvitations] = useState<IInvitation[]>([]);
    const [inviteStats, setInviteStats] = useState<InviteStats | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [invitations, stats] = await Promise.all([
                    GetMyInvitations(),
                    GetInviteStats(),
                ]);

                setMyInvitations(invitations);
                setInviteStats(stats);

                // Set the most recent invitation code if exists
                if (invitations.length > 0) {
                    setReferralCode(invitations[0].code);
                }
            } catch (error) {
                console.error("Error loading invite data:", error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    // Countdown effect
    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (cooldown > 0) {
            timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [cooldown]);

    // Fade-in effect for sections
    useEffect(() => {
        if (referralCode) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 500,
                useNativeDriver: true,
            }).start();
        }
    }, [referralCode]);

    const generateCodeMutation = useMutation({
        mutationFn: () => GenerateInvitation(),
        onSuccess: (newInvitation) => {
            setReferralCode(newInvitation.code);
            setMyInvitations((prev) => [newInvitation, ...prev]);
            // Update stats
            if (inviteStats) {
                setInviteStats({
                    ...inviteStats,
                    totalInvites: inviteStats.totalInvites + 1,
                    pendingInvites: inviteStats.pendingInvites + 1,
                });
            }
        },
        onError: (err) => console.error("Erro ao gerar código:", err),
    });

    const handleGenerateCode = async () => {
        if (cooldown > 0) {
            Alert.alert(
                "Aguarde",
                `Você pode gerar outro código em ${cooldown}s.`,
            );
            return;
        }

        setCooldown(30);
        try {
            await generateCodeMutation.mutateAsync();
        } catch (error) {
            console.error("Erro ao gerar código:", error);
            setCooldown(0); // Reset cooldown on error
        }
    };

    const handleCopyCode = async () => {
        if (!referralCode) return;
        await Clipboard.setStringAsync(referralCode);
        Alert.alert("Copiado!", "Seu código de indicação foi copiado.");
    };

    const handleShareCode = async () => {
        if (!referralCode) return;
        try {
            await Share.share({
                message: `Use meu código de indicação para ganhar benefícios: https://dimber.io/${referralCode}`,
            });
        } catch (error) {
            console.error("Erro ao compartilhar:", error);
        }
    };

    return (
        <BaseContainer>
            <VStack flex={1} >
                <HeaderContainer title="Convidar Personalidades" />
                    <VStack px="$4" py="$16" space="xl" width="100%">
                       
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
                                <VStack alignItems="center" space="sm" maxWidth="$80" >
                                    <Heading 
                                        fontSize="$2xl" 
                                        fontWeight="$Inter_700Bold"
                                        color="$gray900"
                                        textAlign="center"
                                        lineHeight="$2xl"
                                    >
                                        Compartilhe o Dimber com seus amigos
                                    </Heading>
                                    <Text 
                                        fontSize="$md" 
                                        color="$gray600"
                                        textAlign="center"
                                        lineHeight="$sm"
                                        fontFamily="$Inter_400Regular"
                                    >
                                        Convide personalidades e aproveite as vantagens exclusivas em nossas plataforma.
                                    </Text>
                                </VStack>
                            </VStack>
                            

                        <VStack style={styles.codeSection}>
                            {!referralCode ? (
                                <VStack style={styles.generateCodeContainer}>
                                    <Text style={styles.generateText}>
                                        Gere seu código de indicação para
                                        começar a compartilhar
                                    </Text>
                                    <Button
                                        size="lg"
                                        onPress={handleGenerateCode}
                                        style={styles.generateButton}
                                    >
                                        <FontAwesome5
                                            name="magic"
                                            size={18}
                                            color="#FFF"
                                            style={{ marginRight: 8 }}
                                        />
                                        <ButtonText fontSize="$sm" color="white" textAlign="center" fontFamily="$Inter_400Regular" >
                                            Gerar Meu Código
                                        </ButtonText>
                                    </Button>
                                </VStack>
                            ) : (
                                <Animated.View
                                    style={[
                                        styles.codeContainer,
                                        { opacity: fadeAnim },
                                    ]}
                                >
                                    <VStack style={styles.codeWrapper}>
                                        <HStack style={styles.codeHeader}>
                                            <FontAwesome5
                                                name="ticket-alt"
                                                size={16}
                                                color="#00A8FF"
                                            />
                                            <Text fontSize="$sm" color="$gray600" fontFamily="$Inter_400Regular" textAlign="center" lineHeight="$lg" >
                                                Código único para cada indicação.
                                            </Text>
                                        </HStack>

                                        <HStack style={styles.codeDisplay}>
                                            <Text style={styles.codeText}>
                                                {referralCode}
                                            </Text>
                                            <Pressable
                                                onPress={handleCopyCode}
                                                style={styles.copyButton}
                                            >
                                                <MaterialIcons
                                                    name="content-copy"
                                                    size={22}
                                                    color="#FFF"
                                                />
                                            </Pressable>
                                        </HStack>

                                        <HStack style={styles.actionButtons}>
                                            <Button
                                                variant="outline"
                                                onPress={handleGenerateCode}
                                                disabled={cooldown > 0}
                                                style={[
                                                    styles.newCodeButton,
                                                    cooldown > 0 &&
                                                        styles.disabledButton,
                                                ]}
                                            >
                                                <ButtonText fontSize="$sm" color="white" textAlign="center" fontFamily="$Inter_500Medium" >
                                                    {cooldown > 0
                                                        ? `Aguarde ${cooldown}s para gerar um novo código`
                                                        : "Gerar novo código"}
                                                </ButtonText>
                                            </Button>
                                        </HStack>
                                    </VStack>
                                </Animated.View>
                            )}
                        </VStack>

                        {referralCode && (
                            <Animated.View
                                style={[
                                    styles.qrSection,
                                    { opacity: fadeAnim },
                                ]}
                            >
                               
                            </Animated.View>
                        )}

                    </VStack>

                    
                        <VStack 
                         alignItems="center" justifyContent="center"
                         position="absolute" bottom={0}left={0} right={0} backgroundColor="$white" p="$3" pb="$6" >
                            <Text fontSize="$sm" color="$gray500" marginBottom={4} textAlign="center" fontFamily="$Inter_500Medium">
                                Ficou com alguma dúvida?
                            </Text>
                            <Pressable
                                onPress={() =>
                                    router.push("/(config)/(app)/terms")
                                }
                                style={styles.termsButton}
                            >
                                <Text style={styles.termsText}>
                                    Leia nossos termos e condições
                                </Text>
                                <MaterialIcons
                                    name="arrow-forward"
                                    size={16}
                                    color="#00A8FF"
                                />
                            </Pressable>
                        </VStack>
            </VStack>
        </BaseContainer>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: "#F5F7FA",
    },
    scrollContent: {
        flexGrow: 1,
    },
    mainContent: {
        padding: 20,
        gap: 24,
    },
    heroSection: {
        alignItems: "center",
        marginBottom: 10,
    },
    heroImage: {
        width: 90,
        height: 110,
        marginBottom: 16,
    },
    heroIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    heroTitle: {
        fontSize: 24,
        fontWeight: "700",
        textAlign: "center",
        color: "#1F2937",
        marginBottom: 12,
    },
    heroSubtitle: {
        fontSize: 16,
        textAlign: "center",
        color: "#4B5563",
        lineHeight: 22,
        paddingHorizontal: 10,
    },
    codeSection: {
        marginVertical: 10,
    },
    generateCodeContainer: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        borderColor: Colors.gray500 ,
        borderWidth: 0.2,
    },
    generateText: {
        fontSize: 16,
        textAlign: "center",
        color: "#4B5563",
        marginBottom: 20,
    },
    generateButton: {
        backgroundColor: "#00A8FF",
        borderRadius: 12,
        paddingHorizontal: 24,
        flexDirection: "row",
        alignItems: "center",
    },
    codeContainer: {
        marginVertical: 5,
    },
    codeWrapper: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 15,
        borderColor: Colors.gray500 ,
        borderWidth: 0.2,
    },
    codeHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 16,
        gap: 8,
    },
    codeHeaderText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1F2937",
    },
    codeDisplay: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F3F4F6",
        borderRadius: 12,
        padding: 4,
        marginBottom: 20,
    },
    codeText: {
        fontSize: 22,
        fontWeight: "700",
        color: "#1F2937",
        letterSpacing: 1,
        padding: 12,
        flex: 1,
        textAlign: "center",
    },
    copyButton: {
        backgroundColor: "#00A8FF",
        borderRadius: 8,
        padding: 10,
        marginRight: 4,
    },
    actionButtons: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    shareButton: {
        flex: 1,
        backgroundColor: "#00A8FF",
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
    },
    newCodeButton: {
        width: '100%',
        borderColor: "#00A8FF",
        borderRadius: 9,
    },
    disabledButton: {
        width: '100%',
        backgroundColor: "#00A8FF",
    },
    qrSection: {
        marginVertical: 5,
    },
    qrContainer: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
    },
    qrHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20,
        gap: 8,
    },
    qrHeaderText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#1F2937",
    },
    qrImage: {
        width: 180,
        height: 180,
        marginBottom: 20,
    },
    qrPlaceholder: {
        fontSize: 80,
        marginBottom: 20,
    },
    qrShareButton: {
        borderColor: "#00A8FF",
        borderRadius: 12,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
    },
    qrShareText: {
        color: "#00A8FF",
    },
    footer: {
        alignItems: "center",
        marginTop: 20,
        marginBottom: 10,
    },
    footerText: {
        fontSize: 14,
        color: "#4B5563",
        marginBottom: 8,
    },
    termsButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    termsText: {
        fontSize: 14,
        color: "#00A8FF",
        fontWeight: "500",
    },
});