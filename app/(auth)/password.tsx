import React, { useState } from "react";

import {
    VStack,
    HStack,
    ButtonIcon,
    Spinner,
    ButtonText,
    Input,
    InputField,
    InputIcon,
    InputSlot,
    Text,
} from "@/gluestackComponents";

import { BaseContainer } from "../../components/ui/BaseContainer";

import { GoBack } from "../../components/ui/GoBack";

import { Controller, useForm } from "react-hook-form";

import { EyeOff, Eye } from "lucide-react-native";

import api from "@/utils/api";

import { useLocalSearchParams, useRouter, Link } from "expo-router";

import { Heading, Paragraph } from "@/components/typography";

import { useAuth } from "@/Context/AuthProvider";

import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Colors } from "@/constants/Colors";

import { useTranslation } from "react-i18next";

const PasswordScreen = () => {
    const { t } = useTranslation(); // Hook movido para dentro do componente
    const router = useRouter();
    
    // Schema criado dentro do componente para ter acesso ao t
    const passwordSchema = z.object({
        password: z
            .string({ message: t("password.required") })
            .min(6, t("password.minLength")),
    });

    type PasswordSchema = z.infer<typeof passwordSchema>;

    const { emailOrUsername } = useLocalSearchParams<{
        emailOrUsername?: string;
    }>();

    if (!emailOrUsername) {
        console.error("Email ou nome de usuário não encontrado na query.");
        router.back();
    }

    const { signIn } = useAuth();

    const {
        control,
        handleSubmit,
        formState: { errors },
        setError,
        watch,
    } = useForm<PasswordSchema>({
        resolver: zodResolver(passwordSchema),
    });

    const [isLoading, setIsLoading] = useState(false);

    const [showPassword, setShowPassword] = useState(false);

    const HandleLogin = async (data: PasswordSchema) => {
        setIsLoading(true);

        try {
            const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                emailOrUsername ?? "",
            );

            const user = await signIn({
                ...(isEmail
                    ? { email: emailOrUsername ?? "" }
                    : { username: emailOrUsername ?? "" }),
                password: data.password,
            });

            if (user) {
                router.replace("/(tabs)/explore");
            } else {
                router.replace("/(auth)/facial-verification");
            }
        } catch (error: any) {
            console.error("Erro durante o login:", error.response.data);

            setError("password", {
                type: "manual",
                message: t("password.invalidCredentials"),
            });
        } finally {
            setIsLoading(false);
        }
    };

    const PasswordShowIcon = showPassword ? EyeOff : Eye;

    return (
        <BaseContainer justifyContent="space-between" pb="$4">
            <VStack gap="$4">
                <HStack alignItems="center" justifyContent="space-between">
                    <GoBack
                        onPress={() => {
                            // @ts-ignore
                            router.replace("(auth)/");
                        }}
                    />
                </HStack>
                <VStack gap="$4">
                    <Heading size="2xl">{t("password.title")}</Heading>
                    <Paragraph mb="$4">{t("password.description")}</Paragraph>
                    <VStack gap="$4">
                        <Paragraph weight="bold">{t("password.password")}</Paragraph>
                        <Controller
                            control={control}
                            name="password"
                            render={({
                                field: { onBlur, onChange, ref, value },
                            }) => (
                                <Input
                                    variant="outline"
                                    isInvalid={!!errors.password}
                                >
                                    <InputField
                                        type={
                                            showPassword ? "text" : "password"
                                        }
                                        placeholder={t("password.placeholder")}
                                        onChangeText={onChange}
                                        onBlur={onBlur}
                                        value={value}
                                        ref={ref}
                                        secureTextEntry={!showPassword}
                                    />
                                    <InputSlot
                                        pr="$3"
                                        onPress={() =>
                                            setShowPassword(!showPassword)
                                        }
                                    >
                                        <InputIcon>
                                            <PasswordShowIcon
                                                size={20}
                                                color="black"
                                            />
                                        </InputIcon>
                                    </InputSlot>
                                </Input>
                            )}
                        />
                        {errors.password?.message &&
                            typeof errors.password.message === "string" && (
                                <Text color="$negative" fontSize="$md" mt="-$2">
                                    {errors.password.message}
                                </Text>
                            )}
                        
                        <Link href="/(auth)/reset-password" asChild>
                           <Text
                             size="sm"
                             textAlign="center"
                             mt="$2"
                             textDecorationColor="$primaryDefault"
                             textDecorationLine="underline"
                             color="$primaryDefault"
                           >
                             {t("password.forgotPassword")}
                           </Text>
                        </Link>
                    </VStack>
                </VStack>
            </VStack>
            <VStack>
                <Button
                    mt="$4"
                    isDisabled={
                        isLoading ||
                        watch("password") === "" ||
                        watch("password") == null
                    }
                    onPress={handleSubmit(HandleLogin)}
                >
                    {isLoading && (
                        <ButtonIcon>
                            <Spinner />
                        </ButtonIcon>
                    )}
                    {!isLoading && (
                        <ButtonText >{t("password.loginButton")}</ButtonText>
                    )}
                </Button>
            </VStack>
        </BaseContainer>
    );
};

export default PasswordScreen;

