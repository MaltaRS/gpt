import { ScrollView, StyleSheet } from "react-native";
import { useTranslation } from 'react-i18next';
import {
    HStack,
    VStack,
    Text,
    Pressable,
    Box as GlueBox,
} from "@/gluestackComponents";

import { useRouter } from "expo-router";
import { ChevronRight, FileText, Shield } from "lucide-react-native";
import { Colors } from "@/constants/Colors";

    
import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";

const Configsecurity = () => {
    const router = useRouter();
    const { t } = useTranslation();

    const ConfigItem = ({ title, icon: Icon, color = Colors.gray800, onPress }) => (
        <Pressable onPress={onPress} $gray100 style={styles.configItem}>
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
        <BaseContainer>
            <VStack flex={1}>
                <HeaderContainer title={t("about.title")} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    <GlueBox px="$1" py="$4">
                        <VStack space="xs">
                            <ConfigItem 
                                title={t("about.terms")}
                                icon={FileText}
                                onPress={() => router.push("/(config)/(app)/terms")}
                            />
                            <ConfigItem 
                                title={t("about.privacy")}
                                icon={Shield}
                                onPress={() => router.push("/(config)/(app)/privacy")}
                            />
                        </VStack>
                    </GlueBox>
                </ScrollView>
            </VStack>
        </BaseContainer>
    );
};

const styles = StyleSheet.create({
    configItem: {
        paddingVertical: 12,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.gray100,
    }
});

export default Configsecurity;

