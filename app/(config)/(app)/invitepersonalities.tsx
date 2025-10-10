import { useState, useEffect, useMemo } from "react";
import { Share, Alert, StyleSheet, Animated } from "react-native";
import { useTranslation } from "react-i18next";
import { useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useMutation } from "@tanstack/react-query";

import {
  Box,
  ButtonText,
  HStack,
  Pressable,
  Text,
  VStack,
  Icon,
} from "@/gluestackComponents";

import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { Gift, Sparkles } from "lucide-react-native";

import {
  GenerateProfessionalInvitation,
  GetMyInvitations,
  GetInviteStats,
  IInvitation,
  InviteStats,
} from "@/connection/invite/InviteConnection";
import { fetchUser } from "@/connection/auth/UserConnection";
import { Paragraph, Title } from "@/components/typography";

export default function SharedDimberScreen() {
  const [referralCode, setReferralCode] = useState("");
  const [fadeAnim] = useState(new Animated.Value(0));
  const [cooldown, setCooldown] = useState(0);
  const [myInvitations, setMyInvitations] = useState<IInvitation[]>([]);
  const [inviteStats, setInviteStats] = useState<InviteStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState<boolean>(false);
  const router = useRouter();
  const { t } = useTranslation();

  // Apenas medidas/layout no StyleSheet (NENHUMA cor aqui)
  const styles = useMemo(
    () =>
      StyleSheet.create({
        codeSection: { marginVertical: 10 },
        codeContainer: { marginVertical: 5 },
        generateButton: {
          borderRadius: 500,
          paddingHorizontal: 24,
          flexDirection: "row",
          alignItems: "center",
        },
        copyButton: {
          borderRadius: 24,
          padding: 10,
          marginRight: 4,
        },
        newCodeButton: {
          width: "100%",
          borderRadius: 50,
        },
        disabledButton: {
          borderRadius: 500,
          width: "100%",
        },
        codeText: {
          fontSize: 22,
          fontWeight: "700",
          letterSpacing: 1,
          padding: 12,
          flex: 1,
          textAlign: "center",
        },
        termsButton: {
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
        },
      }),
    []
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const session = await fetchUser();
        const canInvite = session?.user?.invite === true;
        setAllowed(canInvite);
        if (!canInvite) {
          router.back();
          return;
        }

        const [invitations, stats] = await Promise.all([
          GetMyInvitations(),
          GetInviteStats(),
        ]);

        const professionalInvites = (invitations || []).filter(
          (inv) => inv.type === "PROFESSIONAL"
        );
        setMyInvitations(professionalInvites);
        setInviteStats(stats);

        if (professionalInvites.length > 0) {
          setReferralCode(professionalInvites[0].code);
        } else {
          setReferralCode("");
        }
      } catch (error) {
        console.error("Error loading invite data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Countdown
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Fade-in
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
    mutationFn: () => GenerateProfessionalInvitation(),
    onSuccess: (newInvitation) => {
      setReferralCode(newInvitation.code);
      setMyInvitations((prev) => [newInvitation, ...prev]);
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
        t("sharedDimber.waitTitle"),
        t("sharedDimber.waitMessage", { cooldown })
      );
      return;
    }

    setCooldown(30);
    try {
      await generateCodeMutation.mutateAsync();
    } catch (error) {
      console.error(t("sharedDimber.generateCodeError"), error);
      setCooldown(0);
    }
  };

  const handleCopyCode = async () => {
    if (!referralCode) return;
    await Clipboard.setStringAsync(referralCode);
    Alert.alert(t("sharedDimber.copiedTitle"), t("sharedDimber.copiedMessage"));
  };

  const handleShareCode = async () => {
    if (!referralCode) return;
    try {
      await Share.share({
        message: t("sharedDimber.shareMessage", { referralCode }),
      });
    } catch (error) {
      console.error(t("sharedDimber.shareError"), error);
    }
  };

  return (
    <BaseContainer>
      <VStack flex={1}>
        <HeaderContainer title={t("sharedDimber.headerTitle")} />

        <VStack px="$4" py="$16" gap="$6" width="100%">
          {/* Hero */}
          <VStack alignItems="center" gap="$6">
            <Box bg="$blue50" rounded="$full" p="$6" position="relative">
              <Icon as={Gift} size="xl" color="$primaryDefault" />
              <Box position="absolute" top="$1" right="$1">
                <Icon as={Sparkles} size="xs" color="$amber500" />
              </Box>
            </Box>

            <VStack alignItems="center" gap="$2" maxWidth="$80">
              <Title size="2xl" textAlign="center">
                {t("sharedDimber.mainTitle")}
              </Title>
            </VStack>
          </VStack>

          <VStack style={styles.codeSection}>
            {!referralCode ? (
              <VStack
                bg="$background0"
                rounded="$lg"
                px="$5"
                py="$3"
                alignItems="center"
                borderColor="$border200"
                borderWidth={1}
              >
                <Paragraph textAlign="center">
                  {t("sharedDimber.generateDescription")}
                </Paragraph>

                <Button
                  borderRadius={300}
                  mt="$2.5"
                  size="lg"
                  onPress={handleGenerateCode}
                  bg="$primaryDefault"
                  style={styles.generateButton}
                >
                  <Icon as={FontAwesome5} name="magic" size="sm" color="$background0" mr="$2" />
                  <ButtonText fontSize="$sm" color="$background0" textAlign="center" fontFamily="$Inter_400Regular">
                    {t("sharedDimber.generateButton")}
                  </ButtonText>
                </Button>
              </VStack>
            ) : (
              <Animated.View style={[styles.codeContainer, { opacity: fadeAnim }]}>
                <VStack
                  bg="$background0"
                  rounded="$lg"
                  p="$6"
                  borderColor="$border200"
                  borderWidth={1}
                  shadowColor="$background900"
                  shadowOffset={{ width: 0, height: 2 }}
                  shadowOpacity={0.06}
                  shadowRadius={15}
                  elevation={3}
                >
                  <HStack alignItems="center" mb="$4" gap="$2">
                    <Icon as={FontAwesome5} name="ticket-alt" size="sm" color="$primaryDefault" />
                    <Paragraph textAlign="center">
                      {t("sharedDimber.codeDescription")}
                    </Paragraph>
                  </HStack>

                  <HStack
                    alignItems="center"
                    justifyContent="space-between"
                    bg="$background100"
                    rounded="$md"
                    p="$1"
                    mb="$5"
                  >
                    <Text
                      color="$text900"
                      style={styles.codeText}
                    >
                      {referralCode}
                    </Text>

                    <Pressable onPress={handleCopyCode} bg="$primaryDefault" style={styles.copyButton}>
                      <Icon as={MaterialIcons} name="content-copy" size="md" color="$background0" />
                    </Pressable>
                  </HStack>

                  <HStack>
                    <Button
                      variant="outline"
                      onPress={handleGenerateCode}
                      disabled={cooldown > 0}
                      borderColor="$primaryDefault"
                      style={[styles.newCodeButton, cooldown > 0 && styles.disabledButton]}
                      bg={cooldown > 0 ? "$primaryDefault" : "transparent"}
                    >
                      <ButtonText
                        fontSize="$sm"
                        color={cooldown > 0 ? "$background0" : "$primaryDefault"}
                        textAlign="center"
                        fontFamily="$Inter_500Medium"
                      >
                        {cooldown > 0
                          ? t("sharedDimber.cooldownMessage", { cooldown })
                          : t("sharedDimber.generateNewCode")}
                      </ButtonText>
                    </Button>
                  </HStack>
                </VStack>
              </Animated.View>
            )}
          </VStack>

          {referralCode && <Animated.View style={{ opacity: fadeAnim }} />}
        </VStack>

        <VStack
          alignItems="center"
          justifyContent="center"
          position="absolute"
          bottom={0}
          left={0}
          right={0}
          bg="$background0"
          p="$3"
          pb="$6"
        >
          <Text
            fontSize="$sm"
            color="$text500"
            mb="$1"
            textAlign="center"
            fontFamily="$Inter_500Medium"
          >
            {t("sharedDimber.questionsText")}
          </Text>

          <Pressable onPress={() => router.push("/(config)/(app)/terms")} style={styles.termsButton}>
            <Paragraph size="sm" color="$primaryDefault">
              {t("sharedDimber.termsText")}
            </Paragraph>
            <Icon as={MaterialIcons} name="arrow-forward" size="sm" color="$primaryDefault" />
          </Pressable>
        </VStack>
      </VStack>
    </BaseContainer>
  );
}
