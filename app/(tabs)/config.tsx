import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import {
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    HStack,
    VStack,
    Pressable,
    Box as GlueBox,
    Divider,
} from "@/gluestackComponents";

import { ProfileName, Paragraph, Title } from "@/components/typography";

import { useRouter } from "expo-router";
import {
    ChevronRight,
    Bell,
    Shield,
    MessageCircle,
    HandCoins,
    User,
    UserPlus,
    HelpCircle,
    LogOut,
    Lock,
    ShieldCheck,
    Globe,
    CircleAlert,
    BadgePercent,
} from "lucide-react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useGoogleAuth } from "@/Context/GoogleAuthProvider";
import { useAuth } from "@/Context/AuthProvider";
import { Colors } from "@/constants/Colors";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import React from "react";

const ConfigScreen = () => {
    const router = useRouter();
    const { user } = useAuth();
    const { signOut } = useGoogleAuth();
    const { t } = useTranslation();
    const [modalVisible, setModalVisible] = useState(false);

    const isVerified = user?.verifiedAt != null;

    const handleSignOut = async () => {
        setModalVisible(false);
        await signOut();
    };

    const ConfigItem = ({
        title,
        icon: Icon,
        color = Colors.gray800,
        onPress,
    }: {
        title: string;
        icon: React.ComponentType<{
            size?: number | undefined;
            color?: string | undefined;
        }>;
        color?: string;
        onPress: () => void;
    }) => (
        <Pressable onPress={onPress} style={styles.configItem}>
            <HStack alignItems="center" space="md">
                {Icon && (
                    <GlueBox style={styles.iconContainer}>
                        <Icon size={18} color={color} />
                    </GlueBox>
                )}
                <Paragraph flex={1}>{title}</Paragraph>
                <ChevronRight size={18} color={Colors.gray300} />
            </HStack>
        </Pressable>
    );

    return (
        <BaseContainer>
            <VStack flex={1} gap="$4">
                <HeaderContainer title={t("config.title")} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    <VStack gap="$2">
                        <GlueBox>
                            <Pressable
                                onPress={() =>
                                    router.push(`/(profile)/${user?.uuid}`)
                                }
                                style={styles.profileContainer}
                            >
                                <HStack
                                    px="$1"
                                    flex={1}
                                    gap="$4"
                                    alignItems="center"
                                >
                                    <GlueBox
                                        position="relative"
                                        width={82}
                                        height={82}
                                    >
                                        <Avatar width={82} height={82}>
                                            <AvatarFallbackText size="2xl">
                                                {user?.name}
                                            </AvatarFallbackText>
                                            <AvatarImage
                                                source={
                                                    user?.icon
                                                        ? { uri: user.icon }
                                                        : undefined
                                                }
                                                alt={user?.name}
                                            />
                                        </Avatar>
                                    </GlueBox>
                                    <VStack flex={1} gap="$1">
                                        {/* Nome + selo de verificado */}
                                        <HStack alignItems="center" gap="$1">
                                            <ProfileName size="md">
                                                {user?.name}
                                            </ProfileName>
                                            {isVerified && (
                                                <MaterialIcons
                                                    name="verified"
                                                    size={14}
                                                    color={
                                                        Colors.primaryDefault
                                                    }
                                                />
                                            )}
                                        </HStack>

                                        <Paragraph size="xs">
                                            {t("config.viewProfile")}
                                        </Paragraph>
                                    </VStack>
                                    <ChevronRight
                                        size={20}
                                        color={Colors.gray300}
                                    />
                                </HStack>
                            </Pressable>
                        </GlueBox>

                        <Divider />

                        <GlueBox px="$1" py="$2">
                            <Title>{t("config.sections.messages")}</Title>
                            <VStack space="xs" mt="$2">
                                <ConfigItem
                                    title={t("config.items.notifications")}
                                    icon={(props) => <Bell {...props} />}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(message)/notifications",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.setValues")}
                                    icon={(props) => (
                                        <BadgePercent {...props} />
                                    )}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(message)/values",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.permissions")}
                                    icon={(props) => <Shield {...props} />}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(message)/permissions",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.conversations")}
                                    icon={(props) => (
                                        <MessageCircle {...props} />
                                    )}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(message)/chatoptions",
                                        )
                                    }
                                />
                            </VStack>
                        </GlueBox>

                        <Divider />

                        <GlueBox px="$1" py="$2">
                            <HStack alignItems="center">
                                <Title>{t("config.sections.account")}</Title>
                            </HStack>

                            <VStack space="xs" mt="$2">
                                <ConfigItem
                                    title={t("config.items.accountType")}
                                    icon={(props) => <User {...props} />}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(account)/accountType",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.privacy")}
                                    icon={(props) => <ShieldCheck {...props} />}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(account)/privacy",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.security")}
                                    icon={(props) => <Lock {...props} />}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(account)/security",
                                        )
                                    }
                                />
                            </VStack>
                        </GlueBox>

                        <Divider />

                        <GlueBox px="$1" py="$2">
                            <HStack alignItems="center">
                                <Title>{t("config.sections.app")}</Title>
                            </HStack>

                            <VStack space="xs" mt="$2">
                                <ConfigItem
                                    title={t("config.items.help")}
                                    icon={(props) => <HelpCircle {...props} />}
                                    onPress={() =>
                                        router.push("/(config)/(app)/help")
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.language")}
                                    icon={(props) => <Globe {...props} />}
                                    onPress={() =>
                                        router.push("/(config)/(app)/languages")
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.inviteFriends")}
                                    icon={(props) => <UserPlus {...props} />}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(app)/invitefriends",
                                        )
                                    }
                                />
                                {user?.invite && (
                                    <ConfigItem
                                        title={t(
                                            "config.items.invitePersonalities",
                                        )}
                                        icon={(props) => (
                                            <HandCoins {...props} />
                                        )}
                                        onPress={() =>
                                            router.push(
                                                "/(config)/(app)/invitepersonalities",
                                            )
                                        }
                                    />
                                )}
                                <ConfigItem
                                    title={t("config.items.about")}
                                    icon={(props) => <CircleAlert {...props} />}
                                    onPress={() =>
                                        router.push("/(config)/(app)/about")
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.signOut")}
                                    icon={(props) => <LogOut {...props} />}
                                    color="#FF3B30"
                                    onPress={() => setModalVisible(true)}
                                />
                            </VStack>
                        </GlueBox>
                    </VStack>
                </ScrollView>
            </VStack>

            <ConfirmationModal
                isOpen={modalVisible}
                onClose={() => setModalVisible(false)}
                onConfirm={handleSignOut}
                title={t("config.modal.title")}
                message={t("config.modal.message")}
            />
        </BaseContainer>
    );
};

const styles = StyleSheet.create({
    profileContainer: {
        paddingVertical: 8,
    },
    configItem: {
        paddingVertical: 8,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.gray100,
    },
});

export default ConfigScreen;
