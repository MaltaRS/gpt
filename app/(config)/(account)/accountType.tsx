/* eslint-disable prettier/prettier */
import { useState, useEffect, Fragment } from "react";
import { useRouter } from "expo-router";
import {
    VStack,
    ScrollView,
    Text,
    ButtonText,
    HStack,
    Spinner,
    InputField,
    Input,
    InputIcon,
    InputSlot,
    Pressable,
    Box,
} from "@/gluestackComponents";
import { Button } from "@/components/ui/Button";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { Heading, Paragraph, Title } from "@/components/typography";
import { User, Briefcase, AlertCircle, CheckCircle } from "lucide-react-native";
import { useAuth } from "@/Context/AuthProvider";
import { toast } from "burnt";
import { useTranslation } from "react-i18next";

import {
    updateProfile,
    updateUserAccountType,
} from "@/connection/auth/UserConnection";
import { UseInvitation } from "@/connection/invite/InviteConnection";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import MaskInput from "react-native-mask-input";
import { validateDocument } from "@/utils/documentValidation";
import { Colors } from "@/constants/Colors";
import { ProfessionalOnboardingFlow } from "@/components/signup/ProfessionalOnboardingFlow";

const AccountType = () => {
    const { user } = useAuth();
    const { t } = useTranslation();


    console.log(user);
    
    const router = useRouter();
    const queryClient = useQueryClient();

    const [isSaving, setIsSaving] = useState(false);
    const [selectedAccountType, setSelectedAccountType] = useState<
        "REGULAR" | "PROFESSIONAL" | null
    >(null);
    const [hasInvite, setHasInvite] = useState(true);
    const [inviteCode, setInviteCode] = useState("");
    const [cpf, setCpf] = useState<string>("");
    const [isValidatingCode, setIsValidatingCode] = useState(false);
    const [codeError, setCodeError] = useState<string | null>(null);
    const [codeSuccess, setCodeSuccess] = useState(false);
    const [cpfError, setCpfError] = useState<string | null>(null);
    const [showProfessionalFlow, setShowProfessionalFlow] = useState(false);

    const { mutate: updateUserProfile, isPending: isUpdatingProfile } =
        useMutation({
            mutationFn: updateProfile,
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: ["authenticatedUser"],
                });
            },
            onError: (error: any) => {
               toast({
                    title: t("common.error"),
                    message: t("accountType.updateDocumentError"),
                    haptic: "error",
                });

            },
        });

    useEffect(() => {
        if (user) {
            setSelectedAccountType(user.type as "REGULAR" | "PROFESSIONAL");
        }
    }, [user]);

    useEffect(() => {
        setCodeError(null);
        setCodeSuccess(false);
        if (!hasInvite) {
            setInviteCode("");
        } else {
            setCpf("");
        }
    }, [selectedAccountType, inviteCode, hasInvite]);

    const handleSelectAccountType = (type: "REGULAR" | "PROFESSIONAL") => {
        setSelectedAccountType(type);
        if (type === "REGULAR") {
            setHasInvite(true);
            setInviteCode("");
            setCpf("");
            setCodeError(null);
            setCodeSuccess(false);
            setShowProfessionalFlow(false);
        } else if (type === "PROFESSIONAL" && user?.type === "REGULAR" && !user?.wasProfessional) {
            setHasInvite(true);
            setInviteCode("");
            setCpf("");
            setCodeError(null);
            setCodeSuccess(false);
            setShowProfessionalFlow(false);
        }
    };

    const handleVerifyCode = async () => {
        if (hasInvite) {
            if (!inviteCode) return;
            setIsValidatingCode(true);
            try {
                setCodeSuccess(true);
                toast({ 
                    title: t("accountType.validate.inviteValidTitle"), 
                    message: t("accountType.validate.inviteValidMsg"),
                    haptic: "success"
                })
                setTimeout(() => {
                    setShowProfessionalFlow(true);
                }, 1000);
            } catch (err: any) {
                setCodeError(
                    err?.response?.data?.message ?? t("accountType.validate.inviteInvalid")
                );
            } finally {
                setIsValidatingCode(false);
            }
        } else {
            if (!cpf) return;
            if (!validateDocument(cpf)) {
                setCpfError("CPF inválido");
                return;
            }
            setCpfError(null);
            updateUserProfile({
                documentType: "CPF",
                document: cpf,
            });
        }
    };


    const handleSave = async () => {
        if (!selectedAccountType || !user) return;
        setIsSaving(true);
        try {
            await updateUserAccountType(selectedAccountType);
            queryClient.setQueryData(["authenticatedUser"], (old: any) => ({
                ...old,
                type: selectedAccountType,
            }));
            toast({
                title: t("common.updated"),
                message: t("common.success"),
                haptic: "success",
            });

        } catch {
            toast({
                title: t("common.error"),
                message: t("accountType.updateError"),
                haptic: "error",
            });

        } finally {
            setIsSaving(false);
        }
    };

    const LoadingSkeleton = () => (
        <VStack gap="$4" mt="$6">
            <SkeletonBox width={80} height={32} />
            <SkeletonBox width={100} height={40} />
            {[1, 2].map((i) => (
                <SkeletonBox
                    key={i}
                    width={350}
                    height={100}
                    borderRadius={12}
                />
            ))}
        </VStack>
    );

    const AccountCard = ({
        title,
        description,
        icon: IconComponent,
        isSelected,
        onSelect,
    }: any) => (
        <Pressable
            onPress={onSelect}
            borderWidth={1.5}
            borderColor={isSelected ? "$primaryDefault" : "$gray200"}
            borderRadius="$2xl"
            p="$4"
            bg={isSelected ? "$white" : "$white"}
        >
            <HStack space="md" alignItems="center">
                <Box
                    bg={isSelected ? "$primaryDefault" : "$gray100"}
                    p="$3"
                    borderRadius="$full"
                >
                    <IconComponent
                        size={24}
                        color={isSelected ? Colors.white : Colors.gray500}
                    />
                </Box>
                <VStack flex={1}>
                    <Heading level={3}>{title}</Heading>
                    <Paragraph size="sm" mt="$1">
                        {description}
                    </Paragraph>
                </VStack>
                <Box
                    width="$5"
                    height="$5"
                    borderRadius="$full"
                    borderWidth={1}
                    borderColor={isSelected ? "$primaryDefault" : "$gray300"}
                    bg={isSelected ? "$primaryDefault" : "transparent"}
                    alignItems="center"
                    justifyContent="center"
                >
                    {isSelected && (
                        <Text color="white" size="xs">
                            ✓
                        </Text>
                    )}
                </Box>
            </HStack>
        </Pressable>
    );

    if (user?.isAwaitingApproval) {
        return (
            <BaseContainer>
                <VStack flex={1}>
                    <HeaderContainer title={t("accountType.title")} />

                    <VStack flex={1} justifyContent="center" alignItems="center" px="$6">
                        <Box
                            bg="$gray50"
                            p="$6"
                            borderRadius="$lg"
                            borderWidth={1}
                            borderColor="$gray200"
                            width="100%"
                            alignItems="center"
                        >
                            <Briefcase size={48} color={Colors.gray600} />
                            <Heading level={1} mt="$4" textAlign="center">
                                 {t("accountType.approval.title")}
                            </Heading>
                            <Paragraph size="md" mt="$2" textAlign="center" color="$gray600">
                                {t("accountType.approval.body")}
                            </Paragraph>
                            <Paragraph size="sm" mt="$4" textAlign="center" color="$gray500">
                               {t("accountType.approval.note")}
                            </Paragraph>
                        </Box>
                    </VStack>
                </VStack>
            </BaseContainer>
        );
    }

    // Se o fluxo profissional estiver ativo, mostrar apenas ele ocupando toda a tela
    if (showProfessionalFlow && user?.type === "REGULAR" && !user?.wasProfessional) {
        return (
            <BaseContainer>
                <VStack flex={1}>
                    <ProfessionalOnboardingFlow
                        inviteCode={inviteCode}
                        onComplete={async (inviteCode) => {
                            if (inviteCode) {
                                try {
                                    await UseInvitation({ code: inviteCode });
                                } catch (error) {
                                    console.error("Erro ao usar convite:", error);
                                }
                            }
                            setShowProfessionalFlow(false);
                            router.push("/(auth)/awaiting-approval");
                        }}
                        onCancel={() => {
                            setShowProfessionalFlow(false);
                            setSelectedAccountType(user.type as "REGULAR" | "PROFESSIONAL");
                        }}
                    />
                </VStack>
            </BaseContainer>
        );
    }

    return (
        <BaseContainer>
            <VStack flex={1} justifyContent="space-between">
                <ScrollView flex={1} showsVerticalScrollIndicator={false}>
                    <VStack pb="$4">
                        <HeaderContainer title={t("accountType.title")} />
                        <VStack mt="$2">
                            {selectedAccountType == null ? (
                                <LoadingSkeleton />
                            ) : (
                                <Fragment>
                                    <VStack gap="$4" mt="$2">
                                        <Paragraph>
                                             {t("accountType.subtitle")}
                                        </Paragraph>
                                    </VStack>

                                    <VStack gap="$4" mt="$6">
                                        <AccountCard
                                            title={t("accountType.personal.title")}
                                            description={t("accountType.personal.description")}
                                            icon={User}
                                            isSelected={
                                                selectedAccountType ===
                                                "REGULAR"
                                            }
                                            onSelect={() =>
                                                handleSelectAccountType(
                                                    "REGULAR",
                                                )
                                            }
                                        />
                                        <AccountCard
                                             title={t("accountType.professional.title")}
                                             description={t("accountType.professional.description")}
                                             icon={Briefcase}
                                            isSelected={
                                                selectedAccountType ===
                                                "PROFESSIONAL"
                                            }
                                            onSelect={() =>
                                                handleSelectAccountType(
                                                    "PROFESSIONAL",
                                                )
                                            }
                                        />
                                    </VStack>

                                    {user?.type === "REGULAR" &&
                                        selectedAccountType ===
                                        "PROFESSIONAL" &&
                                        !user?.wasProfessional && (
                                            <VStack mt="$6" space="sm">
                                                <Title>{t("accountType.validate.title")}</Title>
                                                <HStack
                                                    mt="$2"
                                                    space="md"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                >
                                                    <Pressable
                                                        onPress={() =>
                                                            setHasInvite(true)
                                                        }
                                                        w="50%"
                                                        ml="$3"
                                                    >
                                                        <Text
                                                            size="sm"
                                                            color={
                                                                hasInvite
                                                                    ? "$gray800"
                                                                    : "$primaryDefault"
                                                            }
                                                            fontFamily={
                                                                hasInvite
                                                                    ? "$Inter_500Medium"
                                                                    : "$Inter_400Regular"
                                                            }
                                                        >
                                                            {t("accountType.validate.haveInvite")}
                                                        </Text>
                                                    </Pressable>
                                                    <Pressable
                                                        onPress={() =>
                                                            setHasInvite(false)
                                                        }
                                                        w="50%"
                                                    >
                                                        <Text
                                                            size="sm"
                                                            color={
                                                                !hasInvite
                                                                    ? "$gray800"
                                                                    : "$primaryDefault"
                                                            }
                                                            fontFamily={
                                                                !hasInvite
                                                                    ? "$Inter_500Medium"
                                                                    : "$Inter_400Regular"
                                                            }
                                                        >
                                                           {t("accountType.validate.noInvite")}
                                                        </Text>
                                                    </Pressable>
                                                </HStack>

                                                {hasInvite ? (
                                                    <Fragment>
                                                        <Input
                                                            variant="outline"
                                                            isDisabled={
                                                                isValidatingCode ||
                                                                codeSuccess
                                                            }
                                                            isInvalid={
                                                                !!codeError
                                                            }
                                                            height={48}
                                                            mt="$1"
                                                            mb="$2"
                                                        >

                                                            <InputField
                                                                placeholder={t("accountType.validate.invitePlaceholder")}
                                                                value={
                                                                    inviteCode
                                                                }
                                                                onChangeText={
                                                                    setInviteCode
                                                                }
                                                                fontFamily="$Inter_400Regular"
                                                                maxLength={8}

                                                                autoCapitalize="characters"
                                                            />
                                                            <InputSlot pr="$3">
                                                                {codeSuccess && (
                                                                    <InputIcon>
                                                                        <CheckCircle
                                                                            size={16}
                                                                            color="green"
                                                                        />
                                                                    </InputIcon>
                                                                )}
                                                            </InputSlot>
                                                        </Input>
                                                        {codeError && (
                                                            <HStack
                                                                alignItems="center"
                                                                space="xs"
                                                            >
                                                                <AlertCircle
                                                                    size={16}
                                                                    color="red"
                                                                />
                                                                <Text
                                                                    fontSize={
                                                                        14
                                                                    }
                                                                    color="$error600"
                                                                >
                                                                    {codeError}
                                                                </Text>
                                                            </HStack>
                                                        )}
                                                        {codeSuccess && (
                                                            <HStack
                                                                alignItems="center"
                                                                space="xs"
                                                            >
                                                                <CheckCircle
                                                                    size={16}
                                                                    color="green"
                                                                />
                                                                <Text
                                                                    fontSize={
                                                                        14
                                                                    }
                                                                    color="$success600"
                                                                >
                                                                  {t("accountType.validate.inviteSuccessInline")}
                                                                </Text>
                                                            </HStack>
                                                        )}
                                                        <Button
                                                            mt="$4"
                                                            isDisabled={
                                                                isValidatingCode ||
                                                                !inviteCode ||
                                                                codeSuccess
                                                            }
                                                            onPress={
                                                                handleVerifyCode
                                                            }
                                                        >
                                                            {isValidatingCode ? (
                                                                <HStack
                                                                    alignItems="center"
                                                                >
                                                                    <Spinner color="white" />
                                                                    <ButtonText>
                                                                        {t("common.verifying")}
                                                                    </ButtonText>
                                                                </HStack>
                                                            ) : (
                                                                <ButtonText>
                                                                    {t("common.verify")}
                                                                </ButtonText>
                                                            )}
                                                        </Button>
                                                    </Fragment>
                                                ) : (
                                                    <Fragment>
                                                        <Paragraph
                                                            size="sm"
                                                            color="$gray700"
                                                            mb="$4"
                                                        >
                                                            {t("accountType.validate.cpfExplainer")}
                                                        </Paragraph>
                                                        <Input
                                                            variant="outline"
                                                            isInvalid={
                                                                !!cpfError
                                                            }
                                                            mb="$4"
                                                            height={48}
                                                        >
                                                            <MaskInput
                                                                value={cpf}
                                                                onChangeText={(
                                                                    text,
                                                                ) => {
                                                                    setCpf(
                                                                        text,
                                                                    );
                                                                    const cleanCpf =
                                                                        text.replace(
                                                                            /\D/g,
                                                                            "",
                                                                        );
                                                                    if (
                                                                        cleanCpf.length ===
                                                                        11 &&
                                                                        !validateDocument(
                                                                            cleanCpf,
                                                                        )
                                                                    ) {
                                                                        setCpfError(t("accountType.validate.cpfInvalid"));
                                                                    } else {
                                                                        setCpfError(
                                                                            null,
                                                                        );
                                                                    }
                                                                }}
                                                                mask={[
                                                                    /\d/,
                                                                    /\d/,
                                                                    /\d/,
                                                                    ".",
                                                                    /\d/,
                                                                    /\d/,
                                                                    /\d/,
                                                                    ".",
                                                                    /\d/,
                                                                    /\d/,
                                                                    /\d/,
                                                                    "-",
                                                                    /\d/,
                                                                    /\d/,
                                                                ]}
                                                                placeholder="000.000.000-00"
                                                                keyboardType="numeric"
                                                                autoCapitalize="characters"
                                                                maxLength={14}
                                                                style={{marginLeft: 12}}
                                                            />
                                                        </Input>
                                                        {cpfError && (
                                                            <HStack
                                                                alignItems="center"
                                                                space="xs"
                                                            >
                                                                <AlertCircle
                                                                    size={16}
                                                                    color="red"
                                                                />
                                                                <Text
                                                                    fontSize={
                                                                        14
                                                                    }
                                                                    color="$error600"
                                                                >
                                                                    {cpfError}
                                                                </Text>
                                                            </HStack>
                                                        )}
                                                        <Button
                                                            isDisabled={
                                                                !cpf ||
                                                                !!cpfError ||
                                                                isUpdatingProfile
                                                            }
                                                            onPress={
                                                                handleVerifyCode
                                                            }
                                                        >
                                                            {isUpdatingProfile ? (
                                                                <HStack
                                                                    alignItems="center"
                                                                >
                                                                    <Spinner color="white" />
                                                                    <ButtonText>
                                                                        {t("common.saving")}
                                                                    </ButtonText>
                                                                </HStack>
                                                            ) : (
                                                               <ButtonText>
                                                                {t("accountType.validate.requestInvite")}
                                                                </ButtonText>
                                                            )}
                                                        </Button>
                                                    </Fragment>
                                                )}
                                            </VStack>
                                        )}
                                </Fragment>
                            )}
                        </VStack>
                    </VStack>
                </ScrollView>

                {(selectedAccountType === "REGULAR" ||
                    (selectedAccountType === "PROFESSIONAL" &&
                        user?.wasProfessional)) && (
                        <VStack pt="$2" bg="$white">
                            <Button
                                mb="$4"
                                isDisabled={
                                    isSaving ||
                                    selectedAccountType === user?.type
                                }
                                onPress={handleSave}
                            >
                                {isSaving ? (
                                    <HStack space="sm" alignItems="center">
                                        <Spinner color="white" />
                                        <ButtonText  size="lg">{t("common.saving")}</ButtonText>
                                    </HStack>
                                ) : (
                                    <ButtonText size="lg">{t("common.save")}</ButtonText>
                                )}

                            </Button>
                        </VStack>
                    )}
            </VStack>
        </BaseContainer>
    );
};

export default AccountType;
