import { useState } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useTranslation } from 'react-i18next';
import {
    HStack,
    VStack,
    Text,
    Pressable,
    Box as GlueBox,
} from "@/gluestackComponents";

import { useRouter } from "expo-router";
import { ChevronRight, Lock, KeyRound } from "lucide-react-native";
import HeaderContainer from "@/components/HeaderContainer";
import { Colors } from "@/constants/Colors";

    
import { BaseContainer } from "@/components/BaseContainer";
import { GoBack } from "@/components/utils/GoBack";

const configSecurity = () => {
    const router = useRouter();
    const { t } = useTranslation();


    const ConfigItem = ({ title, icon: Icon, color = Colors.gray800 , onPress }) => (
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
                <ChevronRight size={18} color={Colors.gray300}  />
            </HStack>
        </Pressable>
    );

    return (
        <BaseContainer backgroundColor="#FFFFFF">
            <VStack flex={1}>
                <HeaderContainer title={t("security.title")} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 36 }}
                >
                    <GlueBox px="$1" py="$4">
                        <VStack space="xs">
                            <ConfigItem 
                                title={t("security.changePassword")}
                                icon={Lock}
                                onPress={() => router.push("/changePassword")}
                            />
                            <ConfigItem 
                                title={t("security.activate2fa")}
                                icon={KeyRound}
                                onPress={() => router.push("/configSecurity2fa")}
                            />
                        </VStack>
                    </GlueBox>
                </ScrollView>
            </VStack>
        </BaseContainer>
    );
};

const styles = StyleSheet.create({
    header: {
        borderBottomWidth: 0,
    },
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

export default configSecurity;

