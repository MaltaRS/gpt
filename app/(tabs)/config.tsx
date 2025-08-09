import { useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useTranslation } from "react-i18next";
import {
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    HStack,
    VStack,
    Text,
    Pressable,
    Box as GlueBox,
    Divider,
} from "@/gluestackComponents";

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
import MaterialIcons from "@expo/vector-icons/MaterialIcons"; // <-- ADD: para o selo verificado
import { useGoogleAuth } from "@/Context/GoogleAuthProvider";
import { useAuth } from "@/Context/AuthProvider";
import { Colors } from "@/constants/Colors";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";
import TitleInfo from "@/components/utils/TitleInfo";

const ConfigScreen = () => {
    const router = useRouter();
    const { user } = useAuth();
    const { signOut } = useGoogleAuth();
    const { t } = useTranslation();
    const [modalVisible, setModalVisible] = useState(false);

    // ---- VERIFICAÇÃO: calcula selo a partir do verifiedAt do usuário ----
    const isVerified =
        (typeof user?.verifiedAt === "string" && user?.verifiedAt.trim().length > 0) ||
        user?.verifiedAt === true;
    // --------------------------------------------------------------------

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
        icon: React.ReactNode;
        color?: string;
        onPress: () => void;
    }) => (
        <Pressable onPress={onPress} style={styles.configItem}>
            <HStack alignItems="center" space="md">
                {Icon && (
                    <GlueBox style={styles.iconContainer}>
                        {/* @ts-ignore: Icon é passado como componente Lucide */}
                        <Icon size={18} color={color} />
                    </GlueBox>
                )}
                <Text
                    fontSize={16}
                    color={color}
                    fontFamily="$Inter_400Regular"
                    flex={1}
                >
                    {title}
                </Text>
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
                                <HStack px="$1" gap="$4" alignItems="center">
                                    <Avatar
                                        width={82}
                                        height={82}
                                        borderRadius={41}
                                    >
                                        <AvatarFallbackText>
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
                                    <VStack flex={1} gap="$1">
                                        {/* Nome + selo de verificado */}
                                        <HStack alignItems="center" gap="$1">
                                            <Text
                                                size="md"
                                                fontFamily="$Inter_600SemiBold"
                                                color="$gray800"
                                                lineHeight={20}
                                            >
                                                {user?.name}
                                            </Text>
                                            {isVerified && (
                                                <MaterialIcons
                                                    name="verified"
                                                    size={14}
                                                    color={Colors.primaryDefault}
                                                />
                                            )}
                                        </HStack>

                                        <Text
                                            fontSize="$sm"
                                            color="$gray500"
                                            fontFamily="$Inter_400Regular"
                                            lineHeight={18}
                                        >
                                            {t("config.viewProfile")}
                                        </Text>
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
                            <TitleInfo title={t("config.sections.messages")} />
                            <VStack space="xs" mt="$2">
                                <ConfigItem
                                    title={t("config.items.notifications")}
                                    icon={Bell}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(message)/notifications",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.setValues")}
                                    icon={BadgePercent}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(message)/values",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.permissions")}
                                    icon={Shield}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(message)/permissions",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.conversations")}
                                    icon={MessageCircle}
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
                                <TitleInfo
                                    title={t("config.sections.account")}
                                />
                            </HStack>

                            <VStack space="xs" mt="$2">
                                <ConfigItem
                                    title={t("config.items.accountType")}
                                    icon={User}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(account)/accountType",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.privacy")}
                                    icon={ShieldCheck}
                                    onPress={() =>
                                        router.push(
                                            "/(config)/(account)/privacy",
                                        )
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.security")}
                                    icon={Lock}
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
                                <TitleInfo title={t("config.sections.app")} />
                            </HStack>

                            <VStack space="xs" mt="$2">
                                <ConfigItem
                                    title={t("config.items.help")}
                                    icon={HelpCircle}
                                    onPress={() =>
                                        router.push("/(config)/(app)/help")
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.language")}
                                    icon={Globe}
                                    onPress={() =>
                                        router.push("/(config)/(app)/languages")
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.inviteFriends")}
                                    icon={UserPlus}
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
                                        icon={HandCoins}
                                        onPress={() =>
                                            router.push(
                                                "/(config)/(app)/invitepersonalities",
                                            )
                                        }
                                    />
                                )}
                                <ConfigItem
                                    title={t("config.items.about")}
                                    icon={CircleAlert}
                                    onPress={() =>
                                        router.push("/(config)/(app)/about")
                                    }
                                />
                                <ConfigItem
                                    title={t("config.items.signOut")}
                                    icon={LogOut}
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
