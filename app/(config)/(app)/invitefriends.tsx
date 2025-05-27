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
} from "@/gluestackComponents";

import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";
import { Button } from "@/components/ui/Button";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

import iconQRCode from "@/assets/images/iconqrcode.png";
import iconGift from "@/assets/images/icongift.png";

// import { SaveInviteCode } from "@/connection/invite/InviteConnection";

export default function SharedDimberScreen() {
    const [referralCode, setReferralCode] = useState("");
    const [fadeAnim] = useState(new Animated.Value(0));
    const [cooldown, setCooldown] = useState(0);
    const router = useRouter();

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

    const saveCodeMutation = useMutation({
        mutationFn: (code: string) => {
            return Promise.resolve();
        }, //SaveInviteCode(code),
        onError: (err) => console.error("Erro ao salvar código:", err),
    });

    const generateRandomCode = (length = 8) => {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let code = "";
        for (let i = 0; i < length; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    };

    const handleGenerateCode = async () => {
        if (cooldown > 0) {
            Alert.alert(
                "Aguarde",
                `Você pode gerar outro código em ${cooldown}s.`,
            );
            return;
        }
        const newCode = generateRandomCode();
        setReferralCode(newCode);
        setCooldown(30);
        try {
            await saveCodeMutation.mutateAsync(newCode);
        } catch (error) {
            console.error("Erro ao salvar código gerado:", error);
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
            <VStack flex={1} style={styles.container}>
                <HeaderContainer title="Convidar Amigos" />
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <VStack style={styles.mainContent}>
                        {/* Seção Principal */}
                        <VStack style={styles.heroSection}>
                            <Image source={iconGift} style={styles.heroImage} />
                            <Heading style={styles.heroTitle}>
                                Compartilhe o Dimber e ganhe benefícios!
                            </Heading>
                            <Text style={styles.heroSubtitle}>
                                Convide seus amigos e aproveite vantagens
                                exclusivas em nossa plataforma
                            </Text>
                        </VStack>

                        {/* Seção do Código */}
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
                                        <ButtonText>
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
                                            <Text style={styles.codeHeaderText}>
                                                Seu código exclusivo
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
                                                size="md"
                                                variant="outline"
                                                onPress={handleGenerateCode}
                                                disabled={cooldown > 0}
                                                style={[
                                                    styles.newCodeButton,
                                                    cooldown > 0 &&
                                                        styles.disabledButton,
                                                ]}
                                            >
                                                <ButtonText>
                                                    {cooldown > 0
                                                        ? `Aguarde ${cooldown}s para gerar um novo código`
                                                        : "Gerar Novo Código"}
                                                </ButtonText>
                                            </Button>
                                        </HStack>
                                    </VStack>
                                </Animated.View>
                            )}
                        </VStack>

                        {/* Seção QR Code */}
                        {referralCode && (
                            <Animated.View
                                style={[
                                    styles.qrSection,
                                    { opacity: fadeAnim },
                                ]}
                            >
                                <VStack style={styles.qrContainer}>
                                    <HStack style={styles.qrHeader}>
                                        <FontAwesome5
                                            name="qrcode"
                                            size={18}
                                            color="#00A8FF"
                                        />
                                        <Text style={styles.qrHeaderText}>
                                            Compartilhe com QR Code
                                        </Text>
                                    </HStack>

                                    <Image
                                        source={iconQRCode}
                                        style={styles.qrImage}
                                    />

                                    <Button
                                        size="md"
                                        variant="outline"
                                        onPress={handleShareCode}
                                        style={styles.qrShareButton}
                                    >
                                        <MaterialIcons
                                            name="file-download"
                                            size={18}
                                            color="#00A8FF"
                                            style={{ marginRight: 5 }}
                                        />
                                        <Text style={styles.qrShareText}>
                                            Compartilhar QR Code
                                        </Text>
                                    </Button>
                                </VStack>
                            </Animated.View>
                        )}

                        {/* Rodapé */}
                        <VStack style={styles.footer}>
                            <Text style={styles.footerText}>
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
                </ScrollView>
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
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 15,
        elevation: 4,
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
        elevation: 4,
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
        gap: 12,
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
        flex: 1,
        borderColor: "#00A8FF",
        borderRadius: 12,
    },
    disabledButton: {
        borderColor: "#CBD5E1",
        backgroundColor: "#F1F5F9",
    },
    qrSection: {
        marginVertical: 5,
    },
    qrContainer: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 24,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 15,
        elevation: 4,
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
