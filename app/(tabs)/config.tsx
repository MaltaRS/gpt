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
import { useGoogleAuth } from "@/Context/GoogleAuthProvider";
import { useAuth } from "@/Context/AuthProvider";
import { Colors } from "@/constants/Colors";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";
import { BaseContainer } from "@/components/BaseContainer";
import HeaderContainer from "@/components/HeaderContainer";

const ConfigScreen = () => {
    const router = useRouter();
    const { user } = useAuth();
    const { signOut } = useGoogleAuth();
    const { t } = useTranslation();
    const [modalVisible, setModalVisible] = useState(false);

    const handleSignOut = async () => {
        setModalVisible(false);
        await signOut();
    };

    console.log("user", user);

    const SectionTitle = ({ title }) => (
        <HStack alignItems="center" space="md" my="$3" px="$1">
            <Text
                fontSize={16}
                fontFamily="$Inter_500Medium"
                color="$gray800"
                lineHeight={21}
                fontWeight="$bold"
                letterSpacing={0.5}
            >
                {title}
            </Text>
        </HStack>
    );

    const ConfigItem = ({
        title,
        icon: Icon,
        color = Colors.gray800,
        onPress,
    }) => (
        <Pressable onPress={onPress} style={styles.configItem}>
            <HStack alignItems="center" space="md">
                {Icon && (
                    <GlueBox style={styles.iconContainer}>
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
        <BaseContainer backgroundColor="#FFFFFF">
            <VStack flex={1}>
                <HeaderContainer title={t("config.title")} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    {/* Perfil */}
                    <GlueBox px="$1" py="$2" mt="$2">
                        <Pressable
                            onPress={() => router.push("/(profile)/myprofile")}
                            style={styles.profileContainer}
                        >
                            <HStack gap="$4" alignItems="center">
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
                                    <Text
                                        size="md"
                                        fontFamily="$Inter_600SemiBold"
                                        color="$gray800"
                                        lineHeight={20}
                                    >
                                        {user?.name}
                                    </Text>
                                    <Text
                                        fontSize={12}
                                        color="$gray500"
                                        fontFamily="$Inter_400Regular"
                                        lineHeight={12}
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

                    <Divider bg="#F0F0F0" h={1} />

                    <GlueBox px="$1" py="$2">
                        <HStack alignItems="center">
                            <GlueBox
                                width={4}
                                height={20}
                                borderRadius={14}
                                backgroundColor="#00A8FF"
                                marginRight={7}
                            />
                            <SectionTitle
                                title={t("config.sections.messages")}
                            />
                        </HStack>

                        <VStack space="xs">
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
                                    router.push("/(config)/(message)/values")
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

                    <Divider bg="#F0F0F0" h={1} />

                    {/* Conta */}
                    <GlueBox px="$1" py="$2">
                        <HStack alignItems="center">
                            <GlueBox
                                width={4}
                                height={20}
                                borderRadius={14}
                                backgroundColor="#00A8FF"
                                marginRight={7}
                            />
                            <SectionTitle
                                title={t("config.sections.account")}
                            />
                        </HStack>

                        <VStack space="xs">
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
                                    router.push("/(config)/(account)/privacy")
                                }
                            />
                            <ConfigItem
                                title={t("config.items.security")}
                                icon={Lock}
                                onPress={() =>
                                    router.push("/(config)/(account)/security")
                                }
                            />
                        </VStack>
                    </GlueBox>

                    <Divider bg="#F0F0F0" h={1} />

                    {/* App */}
                    <GlueBox px="$1" py="$2">
                        <HStack alignItems="center">
                            <GlueBox
                                width={4}
                                height={20}
                                borderRadius={14}
                                backgroundColor="#00A8FF"
                                marginRight={7}
                            />
                            <SectionTitle title={t("config.sections.app")} />
                        </HStack>

                        <VStack space="xs">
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
                                    router.push("/(config)/(app)/invitefriends")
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
                                            "/(config)/(app)/invitefriends",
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
        paddingVertical: 12,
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
