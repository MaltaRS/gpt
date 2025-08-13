import { Link, Redirect, useRouter } from "expo-router";

import { Controller, useForm } from "react-hook-form";

import { useTranslation } from "react-i18next";

import {
    Box,
    ButtonIcon,
    ButtonText,
    Divider,
    HStack,
    Input,
    InputField,
    ScrollView,
    Text,
    VStack,
} from "@/gluestackComponents";

import { useKeyboardVisibility } from "@/hooks/KeyboardVisibilityHook";

import DimberLogo from "@/assets/icons/dimberLogo.svg";
import GoogleLogo from "@/assets/icons/google.svg";

import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";
import { Terms } from "@/components/ui/Terms";

import { zodResolver } from "@hookform/resolvers/zod";

import { useAuth } from "@/Context/AuthProvider";
import { useGoogleAuth } from "@/Context/GoogleAuthProvider";

import api from "@/utils/api";

import { z } from "zod";

const WelcomeScreen = () => {
    const { t } = useTranslation();

    const { user: googleUser, signIn: googleSignIn } = useGoogleAuth();
    const {
        user,
        isSigningOut,
        loading,
        isFacialVerificationRequired,
        isEnrollmentRequired,
    } = useAuth();

    const isKeyboardVisible = useKeyboardVisibility();
    const router = useRouter();

    const loginSchema = z.object({
        emailOrUsername: z
            .string({ message: t("welcome.requiredField") })
            .min(1, t("welcome.requiredField"))
            .refine(
                (value) =>
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
                    /^[a-zA-Z0-9_.-]+$/.test(value),
                {
                    message: t("welcome.invalidEmailOrUsername"),
                },
            ),
    });

    type LoginData = z.infer<typeof loginSchema>;

    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setError,
    } = useForm<LoginData>({
        resolver: zodResolver(loginSchema),
    });

    const HandleLogin = async (data: LoginData) => {
        try {
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                data.emailOrUsername,
            );
            let response;

            if (isEmail) {
                response = await api.get(`/user/email/${data.emailOrUsername}`);
            } else {
                response = await api.get(
                    `/user/username/${data.emailOrUsername}`,
                );
            }

            const notFound = response.data.available;

            if (notFound) {
                setError("emailOrUsername", {
                    type: "manual",
                    message: t("welcome.userNotFound"),
                });
                return;
            }

            router.push(
                // @ts-ignore
                "/(auth)/password?emailOrUsername=" + data.emailOrUsername,
            );
        } catch (error: any) {
            console.error("Erro durante o login:", error.response.data);
            setError("emailOrUsername", {
                type: "manual",
                message: t("welcome.userNotFound"),
            });
        }
    };

    const HandleGoogleSignIn = async () => {
        await googleSignIn();
    };

    const isAuthenticated = !!user && !loading && !isSigningOut;

    if (isAuthenticated) {
        if (isEnrollmentRequired) {
            return <Redirect href="/(auth)/signup" />;
        }

        return <Redirect href="/(tabs)/explore" />;
    }

    if (isFacialVerificationRequired) {
        return <Redirect href="/(auth)/facial-verification" />;
    }

    if (googleUser) {
        return <Redirect href="/(auth)/signup" />;
    }

    return (
        <BaseContainer px="$6" py="$6">
            <ScrollView>
                <VStack gap="$5" pt="$8" flex={1}>
                    <Box>
                        <DimberLogo width={60} height={40} />
                    </Box>
                    <Text
                        fontFamily="$heading"
                        size="2xl"
                        fontWeight="$bold"
                        color="#000"
                        letterSpacing="$lg"
                    >
                        {t("welcome.title")}
                    </Text>
                    <VStack gap="$4">
                        <Text fontWeight="bold">
                            {t("welcome.emailOrUsernameLabel")}
                        </Text>
                        <VStack gap="$2">
                            <Controller
                                control={control}
                                name="emailOrUsername"
                                render={({ field: { onChange, value } }) => (
                                    <Input
                                        variant="outline"
                                        size="lg"
                                        borderRadius={8}
                                        borderColor="$gray400"
                                        isInvalid={!!errors.emailOrUsername}
                                        $invalid-borderColor="$negative"
                                    >
                                        <InputField
                                            placeholder={t(
                                                "welcome.emailOrUsernamePlaceholder",
                                            )}
                                            value={value}
                                            onChangeText={onChange}
                                            autoCapitalize="none"
                                        />
                                    </Input>
                                )}
                            />
                            {errors.emailOrUsername && (
                                <Text color="$negative">
                                    {errors.emailOrUsername.message}
                                </Text>
                            )}
                        </VStack>
                    </VStack>
                    <Button
                        mt="$4"
                        onPress={handleSubmit(HandleLogin)}
                        isDisabled={!watch("emailOrUsername")}
                    >
                        <ButtonText
                            textAlign="center"
                            fontFamily="$heading"
                            size="lg"
                            fontWeight="$bold"
                        >
                            {t("welcome.continueButton")}
                        </ButtonText>
                    </Button>
                    <Link href="/(auth)/signup" asChild>
                        <Text
                            textAlign="center"
                            mt="$2"
                            textDecorationColor="$primaryDefault"
                            textDecorationLine="underline"
                            color="$primaryDefault"
                        >
                            {t("welcome.signupLink")}
                        </Text>
                    </Link>
                </VStack>
            </ScrollView>
            {!isKeyboardVisible && (
                <VStack gap="$12" pb="$4" pt="$2">
                    <VStack gap="$8">
                        <HStack
                            alignItems="center"
                            gap="$3"
                            justifyContent="center"
                        >
                            <Divider w="45%" bgColor="$gray300" />
                            <Text color="$gray500" size="md" mb="$1">
                                {t("welcome.or")}
                            </Text>
                            <Divider w="45%" bgColor="$gray300" />
                        </HStack>
                        <VStack gap="$2">
                            <Button
                                bgColor="transparent"
                                borderColor="$black"
                                variant="outline"
                                justifyContent="flex-start"
                                alignItems="center"
                                onPress={HandleGoogleSignIn}
                            >
                                <ButtonIcon>
                                    <GoogleLogo width={19} height={19} />
                                </ButtonIcon>
                                <ButtonText
                                    flex={1}
                                    textAlign="center"
                                    color="$black"
                                    size="md"
                                    fontFamily="$jakartMedium"
                                >
                                    {t("welcome.continueWithGoogle")}
                                </ButtonText>
                            </Button>
                        </VStack>
                    </VStack>
                    <Terms />
                </VStack>
            )}
        </BaseContainer>
    );
};

export default WelcomeScreen;
