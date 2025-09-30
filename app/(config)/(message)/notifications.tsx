import { useState, useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { useTranslation } from "react-i18next";
import { VStack, HStack, Pressable, Box, Divider } from "@/gluestackComponents";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { useSettings } from "@/hooks/SettingsHook";
import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { Paragraph, Title } from "@/components/typography";

import {
    Bell,
    MessageCircle,
    CircleDollarSign,
    ShieldQuestion,
    Volume2,
} from "lucide-react-native";
import { Colors } from "@/constants/Colors";

const ConfigItem = ({
    title,
    Icon,
    value,
    onToggle,
}: {
    title: string;
    Icon: any;
    value: boolean;
    onToggle: (v: boolean) => void;
}) => (
    <Pressable onPress={() => onToggle(!value)}>
        <HStack gap="$4" alignItems="center" px="$1">
            <Box style={styles.iconContainer}>
                <Icon size={18} color={Colors.gray800} />
            </Box>
            <Paragraph flex={1}>{title}</Paragraph>
            <View
                style={[
                    styles.switchContainer,
                    {
                        backgroundColor: value
                            ? Colors.primaryDefault
                            : Colors.gray200,
                    },
                ]}
            >
                <View
                    style={[
                        styles.switchThumb,
                        { transform: [{ translateX: value ? 16 : 2 }] },
                    ]}
                />
            </View>
        </HStack>
    </Pressable>
);

const LoadingSkeleton = () => (
    <VStack gap="$6">
        {[0, 1, 2].map((section) => (
            <VStack key={section} gap="$2">
                <SkeletonBox width={200} height={28} />
                <VStack
                    bgColor="$white"
                    pl="$4"
                    borderRadius="$lg"
                    elevation={2}
                >
                    {section === 2
                        ? // Para a seção de sons, apenas 2 itens
                          [1, 2].map((idx) => (
                              <View key={idx}>
                                  <HStack
                                      py="$4"
                                      pr="$4"
                                      alignItems="center"
                                      justifyContent="space-between"
                                  >
                                      <SkeletonBox width={180} height={24} />
                                      <SkeletonBox
                                          width={40}
                                          height={24}
                                          borderRadius="$full"
                                      />
                                  </HStack>
                                  {idx === 1 && <Divider bg="#F0F0F0" h={1} />}
                              </View>
                          ))
                        : // Para as outras seções, mantém 2 itens
                          [1, 2].map((idx) => (
                              <View key={idx}>
                                  <HStack
                                      py="$4"
                                      pr="$4"
                                      alignItems="center"
                                      justifyContent="space-between"
                                  >
                                      <SkeletonBox width={180} height={24} />
                                      <SkeletonBox
                                          width={40}
                                          height={24}
                                          borderRadius="$full"
                                      />
                                  </HStack>
                                  {idx === 1 && <Divider bg="#F0F0F0" h={1} />}
                              </View>
                          ))}
                </VStack>
                {section < 2 && <Divider />}
            </VStack>
        ))}
    </VStack>
);

const ConfigNotifications = () => {
    const { t } = useTranslation();
    const { settings, updateSettings } = useSettings();
    const hasInit = useRef(false);
    const [loading, setLoading] = useState(true);
    const [local, setLocal] = useState({
        messageNotifications: true,
        messageSolicitationNotifications: true,
        paymentNotifications: true,
        supportNotifications: true,
        messageSoundEnabled: true,
        notificationReadSoundEnabled: true,
    });

    useEffect(() => {
        if (!hasInit.current && settings) {
            setLocal({
                messageNotifications:
                    settings.customSettings?.notifications?.messages ?? true,
                messageSolicitationNotifications:
                    settings.customSettings?.notifications
                        ?.messageSolicitation ?? true,
                paymentNotifications:
                    settings.customSettings?.notifications?.payments ?? true,
                supportNotifications:
                    settings.customSettings?.notifications?.support ?? true,
                messageSoundEnabled:
                    settings.customSettings?.sound?.messageSound ?? true,
                notificationReadSoundEnabled:
                    settings.customSettings?.sound?.notificationReadSound ??
                    true,
            });
            setLoading(false);
            hasInit.current = true;
        }
    }, [settings]);

    const handleToggle = async (key: keyof typeof local, value: boolean) => {
        const updated = { ...local, [key]: value };
        setLocal(updated);

        try {
            await updateSettings({
                customSettings: {
                    ...settings?.customSettings,
                    notifications: {
                        ...settings?.customSettings?.notifications,
                        messages: updated.messageNotifications,
                        messageSolicitation:
                            updated.messageSolicitationNotifications,
                        payments: updated.paymentNotifications,
                        support: updated.supportNotifications,
                    },
                    sound: {
                        ...settings?.customSettings?.sound,
                        messageSound: updated.messageSoundEnabled,
                        notificationReadSound:
                            updated.notificationReadSoundEnabled,
                    },
                },
            });
        } catch (err) {
            console.error("Falha ao atualizar notificações", err);
            setLocal(local);
        }
    };

    return (
        <BaseContainer>
            <VStack flex={1} gap="$4">
                <HeaderContainer title={t("notifications.title")} />

                {loading ? (
                    <LoadingSkeleton />
                ) : (
                    <>
                        <VStack gap="$4" mt="$2">
                            <Title>{t("notifications.sectionMessages")} </Title>
                            <ConfigItem
                                title={t("notifications.showNotifications")}
                                Icon={Bell}
                                value={local.messageNotifications}
                                onToggle={(v) =>
                                    handleToggle("messageNotifications", v)
                                }
                            />
                            <Divider />
                            <Title>{t("notifications.sectionEmail")} </Title>
                            <ConfigItem
                                title={t("notifications.solicitation")}
                                Icon={MessageCircle}
                                value={local.messageSolicitationNotifications}
                                onToggle={(v) =>
                                    handleToggle(
                                        "messageSolicitationNotifications",
                                        v,
                                    )
                                }
                            />
                            <ConfigItem
                                title={t("notifications.payments")}
                                Icon={CircleDollarSign}
                                value={local.paymentNotifications}
                                onToggle={(v) =>
                                    handleToggle("paymentNotifications", v)
                                }
                            />
                            <ConfigItem
                                title={t("notifications.support")}
                                Icon={ShieldQuestion}
                                value={local.supportNotifications}
                                onToggle={(v) =>
                                    handleToggle("supportNotifications", v)
                                }
                            />
                            <Divider />
                        </VStack>
                        <VStack gap="$4" mt="$0">
                            <Title>{t("notifications.sectionSounds")} </Title>
                            <ConfigItem
                                title={t("notifications.messageSound")}
                                Icon={Volume2}
                                value={local.messageSoundEnabled}
                                onToggle={(v) =>
                                    handleToggle("messageSoundEnabled", v)
                                }
                            />
                            <ConfigItem
                                title={t("notifications.notificationReadSound")}
                                Icon={Volume2}
                                value={local.notificationReadSoundEnabled}
                                onToggle={(v) =>
                                    handleToggle(
                                        "notificationReadSoundEnabled",
                                        v,
                                    )
                                }
                            />
                        </VStack>
                    </>
                )}
            </VStack>
        </BaseContainer>
    );
};

const styles = StyleSheet.create({
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: Colors.gray100,
    },
    switchContainer: {
        width: 40,
        height: 24,
        borderRadius: 12,
        justifyContent: "center",
        position: "relative",
    },
    switchThumb: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: "#FFFFFF",
        position: "absolute",
    },
});

export default ConfigNotifications;
