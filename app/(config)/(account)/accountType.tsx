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
    InputIcon,
    InputSlot,
    Pressable,
} from "@/gluestackComponents";

import { Button } from "@/components/ui/Button";
import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";
import { SkeletonBox } from "@/components/utils/SkeletonBox";
import { AccountTypeCard } from "@/components/config/AccountTypeCard";

import TitleInfo from "@/components/utils/TitleInfo";

import UserProfessional from "@/assets/icons/appIcons/userProfessional.svg";
import Globe from "@/assets/icons/appIcons/globe.svg";

import { AlertCircle, CheckCircle } from "lucide-react-native";

import { useAuth } from "@/Context/AuthProvider";
import { toast } from "burnt";

import {
    updateProfile,
    updateUserAccountType,
} from "@/connection/auth/UserConnection";
import { UseInvitation } from "@/connection/invite/InviteConnection";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import MaskInput from "react-native-mask-input";

import { validateDocument } from "@/utils/documentValidation";
import { Input } from "@/components/ui/Input";

const AccountType = () => {
    const router = useRouter();
    const { user } = useAuth();
    const queryClient = useQueryClient();

    const [isSaving, setIsSaving] = useState(false);
    const [selectedAccountType, setSelectedAccountType] = useState<
        "REGULAR" | "PROFESSIONAL" | null
    >("REGULAR");

    // Convite
    const [hasInvite, setHasInvite] = useState(true);
    const [inviteCode, setInviteCode] = useState("");
    const [cpf, setCpf] = useState<string>("");
    const [isValidatingCode, setIsValidatingCode] = useState(false);
    const [codeError, setCodeError] = useState<string | null>(null);
    const [codeSuccess, setCodeSuccess] = useState(false);
    const [cpfError, setCpfError] = useState<string | null>(null);

    const { mutate: updateUserProfile, isPending: isUpdatingProfile } =
        useMutation({
            mutationFn: updateProfile,
            onSuccess: () => {
                queryClient.invalidateQueries({
                    queryKey: ["authenticatedUser"],
                });

                // TODO: redirecionar para a rota correta quando usar o CPF
                if (user?.gender) {
                    router.push("/gender");
                } else {
                    router.push("/categories");
                }
            },
            onError: (error: any) => {
                toast({
                    title: "Erro",
                    message: "Falha ao atualizar documento.",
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
        }
    };

    const handleVerifyCode = async () => {
        if (hasInvite) {
            if (!inviteCode) return;
            setIsValidatingCode(true);

            try {
                await UseInvitation({ code: inviteCode });
                setCodeSuccess(true);
                await updateUserAccountType("PROFESSIONAL");
                queryClient.setQueryData(["authenticatedUser"], (old: any) => ({
                    ...old,
                    type: "PROFESSIONAL",
                }));
                toast({
                    title: "Código válido",
                    message: "Redirecionando...",
                    haptic: "success",
                });

                setTimeout(() => {
                    if (user?.gender) {
                        router.push("/(profile)/gender");
                    } else {
                        router.push("/(profile)/categories");
                    }
                }, 1000);
            } catch (err: any) {
                setCodeError(
                    err?.response?.data?.message ||
                        "Código de convite inválido.",
                );
            } finally {
                setIsValidatingCode(false);
            }
        } else {
            // solicitando convite com CPF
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
                title: "Atualizado",
                message: "Sucesso.",
                haptic: "success",
            });
        } catch {
            toast({
                title: "Erro",
                message: "Falha ao atualizar.",
                haptic: "error",
            });
        } finally {
            setIsSaving(false);
        }
    };

    const LoadingSkeleton = () => (
        <VStack gap="$6">
            <SkeletonBox width={220} height={28} />
            <VStack gap="$4">
                {[1, 2].map((i) => (
                    <Fragment key={i}>
                        <VStack borderWidth={1} borderRadius="$lg" p="$4">
                            <HStack alignItems="center" gap="$4">
                                <SkeletonBox
                                    width={29}
                                    height={29}
                                    borderRadius={4}
                                />
                                <SkeletonBox
                                    width={180}
                                    height={22}
                                    borderRadius={4}
                                />
                            </HStack>
                            <HStack
                                mt="$3"
                                alignItems="center"
                                justifyContent="space-between"
                            >
                                <SkeletonBox
                                    width={250}
                                    height={18}
                                    borderRadius={4}
                                />
                                <SkeletonBox
                                    width={20}
                                    height={20}
                                    borderRadius="$full"
                                />
                            </HStack>
                        </VStack>
                    </Fragment>
                ))}
            </VStack>
        </VStack>
    );

    return (
        <BaseContainer>
            <VStack flex={1}>
                <HeaderContainer title="Tipo de conta" />
                <ScrollView
                    contentContainerStyle={{ flexGrow: 1 }}
                    showsVerticalScrollIndicator={false}
                >
                    <VStack mt="$6">
                        <Text
                            size="sm"
                            fontFamily="$Inter_400Regular"
                            color="$gray600"
                        >
                            Defina o tipo de conta ideal para a sua experiência
                            no Dimber.
                        </Text>

                        {selectedAccountType == null ? (
                            <LoadingSkeleton />
                        ) : (
                            <Fragment>
                                <VStack gap="$4" mt="$6">
                                    <AccountTypeCard
                                        title="Conta Comum"
                                        description="Seu perfil será privado e não estará visível para receber mensagens pagas."
                                        icon={Globe}
                                        isSelected={
                                            selectedAccountType === "REGULAR"
                                        }
                                        onSelect={() =>
                                            handleSelectAccountType("REGULAR")
                                        }
                                    />
                                    <AccountTypeCard
                                        title="Conta Profissional"
                                        description="Seu perfil será exibido na página de exploração, permitindo receber mensagens pagas."
                                        icon={UserProfessional}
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
                                    selectedAccountType === "PROFESSIONAL" && (
                                        <VStack mt="$4" space="sm">
                                            <TitleInfo title="Validar conta" />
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
                                                                : "$gray400"
                                                        }
                                                        fontFamily={
                                                            hasInvite
                                                                ? "$Inter_500Medium"
                                                                : "$Inter_400Regular"
                                                        }
                                                    >
                                                        Possuo convite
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
                                                                : "$gray400"
                                                        }
                                                        fontFamily={
                                                            !hasInvite
                                                                ? "$Inter_500Medium"
                                                                : "$Inter_400Regular"
                                                        }
                                                    >
                                                        Não possuo convite
                                                    </Text>
                                                </Pressable>
                                            </HStack>

                                            {hasInvite ? (
                                                <Fragment>
                                                    <Input
                                                        variant="outline"
                                                        size="md"
                                                        isDisabled={
                                                            isValidatingCode ||
                                                            codeSuccess
                                                        }
                                                        isInvalid={!!codeError}
                                                        height={48}
                                                        mt="$1"
                                                        mb="$2"
                                                    >
                                                        <InputField
                                                            placeholder="Digite o código de convite"
                                                            value={inviteCode}
                                                            onChangeText={
                                                                setInviteCode
                                                            }
                                                            size="sm"
                                                            fontFamily="$Inter_400Regular"
                                                            maxLength={8}
                                                        />
                                                        <InputSlot pr="$3">
                                                            {codeSuccess && (
                                                                <InputIcon>
                                                                    <CheckCircle
                                                                        size={
                                                                            20
                                                                        }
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
                                                                fontSize={14}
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
                                                                fontSize={14}
                                                                color="$success600"
                                                            >
                                                                Código válido!
                                                                Redirecionando...
                                                            </Text>
                                                        </HStack>
                                                    )}

                                                    <Button
                                                        size="xl"
                                                        mb="$4"
                                                        variant="solid"
                                                        action="primary"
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
                                                                space="sm"
                                                                alignItems="center"
                                                            >
                                                                <Spinner color="white" />
                                                                <ButtonText
                                                                    textAlign="center"
                                                                    fontFamily="$Inter_600SemiBold"
                                                                    size="xl"
                                                                    lineHeight={
                                                                        24
                                                                    }
                                                                    letterSpacing={
                                                                        0.2
                                                                    }
                                                                >
                                                                    Verificando...
                                                                </ButtonText>
                                                            </HStack>
                                                        ) : (
                                                            <ButtonText
                                                                textAlign="center"
                                                                fontFamily="$Inter_600SemiBold"
                                                                size="xl"
                                                                lineHeight={24}
                                                                letterSpacing={
                                                                    0.2
                                                                }
                                                            >
                                                                Verificar
                                                            </ButtonText>
                                                        )}
                                                    </Button>
                                                </Fragment>
                                            ) : (
                                                <Fragment>
                                                    <Text
                                                        fontFamily="$Inter_400Regular"
                                                        size="sm"
                                                        color="$gray700"
                                                        mb="$1"
                                                    >
                                                        Digite o seu CPF para
                                                        solicitar o convite, ele
                                                        é essencial para futuros
                                                        saques bancários.
                                                    </Text>
                                                    <Input
                                                        variant="outline"
                                                        size="md"
                                                        isInvalid={!!cpfError}
                                                        mb="$2"
                                                        height={48}
                                                    >
                                                        <MaskInput
                                                            value={cpf}
                                                            onChangeText={(
                                                                text,
                                                            ) => {
                                                                setCpf(text);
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
                                                                    setCpfError(
                                                                        "CPF inválido",
                                                                    );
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
                                                            maxLength={14}
                                                            style={{
                                                                fontSize: 16,
                                                                flex: 1,
                                                                paddingHorizontal: 12,
                                                            }}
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
                                                                fontSize={14}
                                                                color="$error600"
                                                            >
                                                                {cpfError}
                                                            </Text>
                                                        </HStack>
                                                    )}

                                                    <Button
                                                        size="xl"
                                                        variant="solid"
                                                        action="primary"
                                                        isDisabled={
                                                            !cpf || !!cpfError
                                                        }
                                                        onPress={
                                                            handleVerifyCode
                                                        }
                                                    >
                                                        {isUpdatingProfile ? (
                                                            <HStack
                                                                space="sm"
                                                                alignItems="center"
                                                            >
                                                                <Spinner color="white" />
                                                                <ButtonText
                                                                    textAlign="center"
                                                                    fontFamily="$Inter_600SemiBold"
                                                                    size="xl"
                                                                    lineHeight={
                                                                        24
                                                                    }
                                                                    letterSpacing={
                                                                        0.2
                                                                    }
                                                                >
                                                                    Salvando...
                                                                </ButtonText>
                                                            </HStack>
                                                        ) : (
                                                            <ButtonText
                                                                textAlign="center"
                                                                fontFamily="$Inter_600SemiBold"
                                                                size="xl"
                                                                lineHeight={24}
                                                                letterSpacing={
                                                                    0.2
                                                                }
                                                            >
                                                                Solicitar
                                                                convite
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
                </ScrollView>

                {selectedAccountType === "REGULAR" && (
                    <Button
                        position="absolute"
                        bottom={0}
                        left={0}
                        right={0}
                        size="xl"
                        mb="$8"
                        variant="solid"
                        action="primary"
                        isDisabled={
                            isSaving || selectedAccountType === user?.type
                        }
                        onPress={handleSave}
                    >
                        {isSaving ? (
                            <HStack space="sm" alignItems="center">
                                <Spinner color="white" />
                                <ButtonText
                                    textAlign="center"
                                    fontFamily="$Inter_600SemiBold"
                                    size="xl"
                                    lineHeight={24}
                                    letterSpacing={0.2}
                                >
                                    Salvando...
                                </ButtonText>
                            </HStack>
                        ) : (
                            <ButtonText
                                textAlign="center"
                                fontFamily="$Inter_600SemiBold"
                                size="xl"
                                lineHeight={24}
                                letterSpacing={0.2}
                            >
                                Salvar
                            </ButtonText>
                        )}
                    </Button>
                )}
            </VStack>
        </BaseContainer>
    );
};

export default AccountType;
