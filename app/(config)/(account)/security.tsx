import { useTranslation } from "react-i18next";
import { VStack } from "@/gluestackComponents";
import { useRouter } from "expo-router";
import { Lock, KeyRound, UserRoundX } from "lucide-react-native";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { ConfigItem } from "@/components/tabs/config/ConfigItem";
import { BaseContainer } from "@/components/ui/BaseContainer";

const ConfigSecurity = () => {
    const router = useRouter();
    const { t } = useTranslation();

    return (
        <BaseContainer>
            <VStack flex={1} gap="$4">
                <HeaderContainer title={t("security.title")} />

                <VStack gap="$4" mt="$2">
                    <ConfigItem
                        title={t("security.changePassword")}
                        icon={Lock}
                        onPress={() => router.push("/changePassword")}
                    />
                    <ConfigItem
                        title={t("security.activate2fa")}
                        icon={KeyRound}
                        onPress={() => router.push("/securitytwofa")}
                    />
                    <ConfigItem
                        title={t("security.accountDeleted")}
                        icon={UserRoundX}
                        category="deleteAccount"
                        onPress={() => router.push("/deleteAccount")}
                    />
                </VStack>
            </VStack>
        </BaseContainer>
    );
};

export default ConfigSecurity;
