import { useTranslation } from "react-i18next";
import { VStack } from "@/gluestackComponents";

import { useRouter } from "expo-router";
import { FileText, Shield } from "lucide-react-native";

import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import ConfigItem from "@/components/config/ConfigItem";
import { useToken } from "@gluestack-style/react";

const About = () => {
    const router = useRouter();
    const { t } = useTranslation();

    return (
        <BaseContainer>
            <HeaderContainer title={t("about.title")} />
            <VStack flex={1} mt="$6">
                <ConfigItem
                    title={t("about.terms")}
                    icon={FileText as any}
                    onPress={() => router.push("/(config)/(app)/terms")}
                />

                <ConfigItem
                    title={t("about.privacy")}
                    icon={Shield as any}
                    onPress={() => router.push("/(config)/(app)/privacy")}
                />
            </VStack>
        </BaseContainer>
    );
};

export default About;