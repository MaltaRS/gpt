import { Fragment, useState } from "react";
import { Alert, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Colors } from "@/constants/Colors";
import { Text, Paragraph, Title } from "@/components/typography";
import { Button } from "@/components/ui/Button";
import DimberLogoWhite from "@/assets/icons/dimberLogoWhite.svg";

import Ionicons from "@expo/vector-icons/Ionicons";

import {
    VStack,
    HStack,
    ScrollView,
    Box,
    Pressable,
    Spinner,
    ButtonText,
} from "@/gluestackComponents";

import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton";
import { BlockUser } from "@/components/tabs/conversations/BlockUser";
import { ReportUser } from "@/components/tabs/conversations/ReportUser";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileAbout } from "@/components/profile/ProfileAbout";
import { ProfileStatistics } from "@/components/profile/ProfileStatistics";
import { ProfileMenu } from "@/components/profile/ProfileMenu";
import { SocialLinks } from "@/components/profile/SocialLinks";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { TabButton } from "@/components/ui/TabButton";
import { GoBack } from "@/components/ui/GoBack";

import { AlertMessage } from "@/components/ui/AlertMessage";

import { useAuth, User } from "@/Context/AuthProvider";
import { useSocket } from "@/Context/SocketProvider";
import { useBlockUser } from "@/hooks/BlockUser";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    GetUserProfile,
    getUserStatistics,
    isUserBlocked,
    Last7Days,
} from "@/connection/auth/UserConnection";
import { formatCentsToMoney } from "@/utils/money";
import { handleFavorite } from "@/utils/favorites";
import { toast } from "burnt";

type ExtendedUser = User & {
    isFavorited?: boolean;
    price: number | null;
    tags?: string[];
    verifiedAt?: string | null;
    createdAt?: string | null;
    gender?: string | null;
    isBlocked?: boolean;
    last7Days?: Last7Days;
};

type SearchParams = {
    userUuid: string;
    search?: string;
};

export default function ProfileScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const queryClient = useQueryClient();
    const { userUuid, search } = useLocalSearchParams<SearchParams>();
    const { user } = useAuth();
    const { block, unblock } = useBlockUser();
    const { socket } = useSocket();

    const [creatingConversation, setCreatingConversation] = useState(false);
    const [showBlockModal, setShowBlockModal] = useState(false);
    const [showReportModal, setShowReportModal] = useState(false);
    const [activeTab, setActiveTab] = useState("tab1");

    const IsNotLoggedUser = userUuid && user?.uuid !== userUuid;

    const { data: userData, isLoading } = useQuery({
        queryKey: ["user", userUuid],
        queryFn: () => GetUserProfile(userUuid, search ?? undefined),
        enabled: !!IsNotLoggedUser,
    });

    const { data: isBlocked } = useQuery({
        queryKey: ["isBlocked", userUuid],
        queryFn: () => isUserBlocked(userUuid),
        enabled: !!IsNotLoggedUser,
    });

    const { data: statistics } = useQuery({
        queryKey: ["statistics"],
        queryFn: () => getUserStatistics(),
    });

    const validatedUser: ExtendedUser = IsNotLoggedUser
        ? ({
              ...userData?.user,
              isFavorited: userData?.isFavorited,
              price: userData?.user?.price || null,
              verifiedAt: userData?.user?.verifiedAt || null,
              createdAt: userData?.user?.createdAt || null,
              gender: userData?.user?.gender || null,
              isBlocked: !!isBlocked,
              last7Days: userData?.last7Days,
          } as ExtendedUser)
        : ({
              ...user,
              price: user?.price || null,
              createdAt: user?.createdAt || null,
              gender: userData?.user?.gender,
              last7Days: statistics?.last7Days,
          } as ExtendedUser);

    function handleCreateConversation() {
        if (!socket || !validatedUser || creatingConversation) return;
        setCreatingConversation(true);
        socket.emit(
            "CreateConversation",
            { participantId: validatedUser.id },
            (response: any) => {
                if (response.error) {
                    Alert.alert(
                        t("error.title"),
                        t("error.createConversation"),
                    );
                } else {
                    queryClient.invalidateQueries({
                        queryKey: ["conversations"],
                    });
                    router.replace(`/(conversations)/${response.id}`);
                }
                setCreatingConversation(false);
            },
        );
    }

    function handleBlock() {
        if (!validatedUser.id) return;
        const id = validatedUser.id.toString();
        const onSuccess = () => {
            queryClient.setQueryData(
                ["isBlocked", userUuid],
                !validatedUser.isBlocked,
            );
            setShowBlockModal(false);
            toast({
                title: validatedUser.isBlocked
                    ? t("profile.unblockedSuccess")
                    : t("profile.blockedSuccess"),
                haptic: "success",
            });
        };
        validatedUser.isBlocked
            ? unblock.mutate(id, { onSuccess })
            : block.mutate(id, { onSuccess });
    }

    function handleReport(reason: string, description: string) {
        if (!validatedUser.id) return;
        setTimeout(() => {
            toast({
                title: t("report.success", "Denúncia enviada com sucesso!"),
                haptic: "success",
            });
            setShowReportModal(false);
        }, 1000);
    }

    function Header() {
        return (
            <Box bg="$background0" style={styles.header}>
                <HStack alignItems="center" justifyContent="space-between">
                    <GoBack onPress={() => router.back()} />
                    <Title size="md" flex={1} textAlign="center">
                        {t("profile.title")}
                    </Title>
                    {validatedUser.id && IsNotLoggedUser ? (
                        <ProfileMenu
                            userId={validatedUser.id.toString()}
                            isBlocked={validatedUser.isBlocked}
                            onBlock={() => setShowBlockModal(true)}
                            onPayments={handleCreateConversation}
                            onReport={() => setShowReportModal(true)}
                        />
                    ) : (
                        <Box style={styles.placeholder} />
                    )}
                </HStack>
            </Box>
        );
    }

    if (IsNotLoggedUser && userData == null && !isLoading) {
        return (
            <BaseContainer>
                <Header />
                <VStack flex={1} alignItems="center" justifyContent="center">
                    <Paragraph textAlign="center">
                        {t("profile.notFound")}
                    </Paragraph>
                </VStack>
            </BaseContainer>
        );
    }

    if (isLoading) {
        return (
            <BaseContainer>
                <VStack flex={1}>
                    <Header />
                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={{ paddingBottom: 86 }}
                    >
                        <ProfileSkeleton />
                    </ScrollView>
                </VStack>
            </BaseContainer>
        );
    }

    return (
        <BaseContainer>
            <VStack flex={1} gap="$4">
                <Header />
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 86 }}
                >
                    <VStack gap="$4">
                        <ProfileHeader
                            name={validatedUser.name}
                            username={validatedUser.username}
                            icon={validatedUser.icon}
                            bio={validatedUser.bio}
                            lastAccessAt={validatedUser.lastAccessAt}
                            verifiedAt={validatedUser.verifiedAt}
                            createdAt={validatedUser.createdAt}
                            shouldGetUserData={IsNotLoggedUser || false}
                            isFavorited={validatedUser.isFavorited}
                            onFavorite={() =>
                                handleFavorite({
                                    id: String(validatedUser.id),
                                    userUuid,
                                    isFavorited: !!validatedUser.isFavorited,
                                    queryClient,
                                    onSuccess: () => {
                                        queryClient.invalidateQueries({
                                            queryKey: ["popularUsers"],
                                        });
                                        queryClient.invalidateQueries({
                                            queryKey: ["userFavorites"],
                                        });
                                    },
                                })
                            }
                            userId={validatedUser.id?.toString()}
                            isBlocked={validatedUser.isBlocked}
                            onBlock={() => setShowBlockModal(true)}
                            onPayments={() => {}}
                            onReport={() => setShowReportModal(true)}
                        />

                        <HStack bg="$background100" borderRadius="$full">
                            <HStack
                                bg="$background100"
                                p={4}
                                borderRadius="$full"
                                alignItems="center"
                                justifyContent="center"
                                alignSelf="center"
                                width="$full"
                            >
                                <TabButton
                                    title={t("profile.about")}
                                    isActive={activeTab === "tab1"}
                                    onPress={() => setActiveTab("tab1")}
                                />
                                {(validatedUser.type === "PROFESSIONAL" ||
                                    !IsNotLoggedUser) && (
                                    <TabButton
                                        title={t("profile.statistics")}
                                        isActive={activeTab === "tab2"}
                                        onPress={() => setActiveTab("tab2")}
                                    />
                                )}
                            </HStack>
                        </HStack>

                        {activeTab === "tab1" ? (
                            <Fragment>
                                <ProfileAbout
                                    content={validatedUser.about}
                                    subcategories={validatedUser.subcategories?.map(
                                        (sub) => sub.name,
                                    )}
                                    interests={validatedUser.interests}
                                    gender={validatedUser.gender}
                                />
                                <SocialLinks links={validatedUser.links} />
                            </Fragment>
                        ) : (
                            <Fragment>
                                {validatedUser.type !== "PROFESSIONAL" ? (
                                    <VStack
                                        minHeight={410}
                                        width="100%"
                                        justifyContent="center"
                                        alignItems="center"
                                    >
                                        <AlertMessage
                                            icon={
                                                <Ionicons
                                                    name="alert-circle-outline"
                                                    size={34}
                                                    color={Colors.gray400}
                                                />
                                            }
                                            title={t(
                                                "profile.noProfessionalAccount.title",
                                            )}
                                            description={t(
                                                "profile.noProfessionalAccount.description",
                                            )}
                                        />
                                        <Pressable
                                            onPress={() =>
                                                router.push(
                                                    "/(config)/(account)/accountType",
                                                )
                                            }
                                        >
                                            <Text color="#00A8FF" fontSize={14}>
                                                {t(
                                                    "profile.noProfessionalAccount.upgradeLink",
                                                )}
                                            </Text>
                                        </Pressable>
                                    </VStack>
                                ) : (
                                    <ProfileStatistics
                                        last7Days={validatedUser.last7Days}
                                        user={validatedUser}
                                    />
                                )}
                            </Fragment>
                        )}
                    </VStack>
                </ScrollView>

                {IsNotLoggedUser && validatedUser?.type === "PROFESSIONAL" && (
                    <Box
                        position="absolute"
                        bottom={0}
                        left={0}
                        right={0}
                        bg="$background0"
                        width="100%"
                        borderTopColor="$border200"
                        pb="$6"
                    >
                        <Button
                            onPress={handleCreateConversation}
                            justifyContent={
                                creatingConversation
                                    ? "center"
                                    : "space-between"
                            }
                        >
                            {creatingConversation ? (
                                <VStack
                                    alignItems="center"
                                    justifyContent="center"
                                >
                                    <Spinner size="small" color="$white" />
                                </VStack>
                            ) : (
                                <Fragment>
                                    <HStack
                                        justifyContent="center"
                                        alignItems="center"
                                    >
                                        <DimberLogoWhite
                                            width={30}
                                            height={28}
                                            style={{
                                                marginLeft: -8,
                                                marginBottom: -2,
                                            }}
                                        />
                                        <ButtonText paddingLeft={12}>
                                            {t("profile.sendMessage")}
                                        </ButtonText>
                                    </HStack>
                                    <ButtonText>
                                        {validatedUser?.price == null
                                            ? "R$ 60,00"
                                            : formatCentsToMoney(
                                                  Number(validatedUser.price),
                                              )}
                                    </ButtonText>
                                </Fragment>
                            )}
                        </Button>
                    </Box>
                )}
            </VStack>

            {validatedUser.id && (
                <Fragment>
                    <BlockUser
                        blockedId={validatedUser.id.toString()}
                        blockedName={validatedUser.name}
                        onClose={() => setShowBlockModal(false)}
                        onBlock={handleBlock}
                        isBlocked={validatedUser.isBlocked}
                        showTrigger={false}
                        isOpen={showBlockModal}
                    />
                    <ReportUser
                        reportedId={validatedUser.id.toString()}
                        reportedName={validatedUser.name}
                        isOpen={showReportModal}
                        onClose={() => setShowReportModal(false)}
                        onReport={handleReport}
                    />
                </Fragment>
            )}
        </BaseContainer>
    );
}

const styles = StyleSheet.create({
    header: {
        borderBottomWidth: 0,
    },
    placeholder: {
        width: 40,
    },
});
