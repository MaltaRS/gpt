import { useState, useCallback } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useTranslation } from 'react-i18next';
import {
    HStack,
    VStack,
    Text,
    Pressable,
    Box as GlueBox,
    Divider,
} from "@/gluestackComponents";

import { useRouter } from "expo-router";
import { ChevronRight, Download, Archive, Trash2 } from "lucide-react-native";

import { Colors } from "@/constants/Colors";

import HeaderContainer from "@/components/HeaderContainer";


import { BaseContainer } from "@/components/BaseContainer";
import { GoBack } from "@/components/utils/GoBack";

interface ConfigItemProps {
    title: string;
    icon?: any;
    color?: string;
    onPress?: () => void;
}

const ChatOptions = () => {
    const router = useRouter();
    const { t } = useTranslation();

    const handleExport = useCallback(() => {
        // Implementar lógica de exportação
        console.log("Export chats");
    }, []);

    const handleArchiveAll = useCallback(() => {
        // Implementar lógica de arquivar todos
        console.log("Archive all chats");
    }, []);

    const handleDeleteAll = useCallback(() => {
        // Implementar lógica de deletar todos
        console.log("Delete all chats");
    }, []);



    const ConfigItem = useCallback(({ 
        title, 
        icon: Icon, 
        color = Colors.gray800, 
        onPress
    }: ConfigItemProps) => (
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
                <ChevronRight size={18} color={Colors.gray300}/>
            </HStack>
        </Pressable>
    ), []); 

    return (
        <BaseContainer>
            <VStack flex={1}>
                <HeaderContainer title={t("chatOptions.title")} />
                    <GlueBox px="$1" py="$4">
                        <VStack space="xs">
                            <ConfigItem 
                                title={t("chatOptions.export")}
                                icon={Download}
                                onPress={handleExport}
                            />
                            <ConfigItem 
                                title={t("chatOptions.archiveAll")}
                                icon={Archive}
                                onPress={handleArchiveAll}
                            />
                            <ConfigItem 
                                title={t("chatOptions.deleteAll")}
                                icon={Trash2}
                                color="#FF3B30"
                                onPress={handleDeleteAll}
                            />                            
                        </VStack>
                    </GlueBox>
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
    },
    scrollContent: {
        paddingBottom: 36,
    },
});

export default ChatOptions;

