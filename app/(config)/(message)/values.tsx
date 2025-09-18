import { useState, useEffect, useRef, Fragment } from "react";
import { useTranslation } from "react-i18next";

import { ScrollView, StyleSheet } from "react-native";

import { useRouter } from "expo-router";

import { Colors } from "@/constants/Colors";

import {
    VStack,
    Text,
    Box as GlueBox,
    ButtonText,
} from "@/gluestackComponents";

import { PercentageSelect } from "@/components/tabs/config/PercentageSelect";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Paragraph, Title } from "@/components/typography";
import { SkeletonBox } from "@/components/ui/SkeletonBox";
import { useSettings } from "@/hooks/SettingsHook";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

import { toast } from "burnt";

export default function ConfigDefinedValueMsgScreen() {
    const { t } = useTranslation();
    const router = useRouter();
    const { settings, updateSettings } = useSettings();
    const hasInitialized = useRef(false);
    const [values, setValues] = useState({
        basePrice: "",
        attachmentPercentage: "",
        videoPercentage: "",
        imagePercentage: "",
    });
    const [isLoading, setIsLoading] = useState(true);

    // Inicializa somente uma vez para evitar loop
    useEffect(() => {
        if (!hasInitialized.current && settings) {
            const ps = settings.priceSettings;
            setValues({
                basePrice: ps?.basePrice?.toString() ?? "",
                attachmentPercentage:
                    ps?.attachmentPercentage?.toString() ?? "",
                videoPercentage: ps?.videoPercentage?.toString() ?? "",
                imagePercentage: ps?.imagePercentage?.toString() ?? "",
            });
            setIsLoading(false);
            hasInitialized.current = true;
        }
    }, [settings]);

    const handleSave = async () => {
        try {
            const base = values.basePrice ? Number(values.basePrice) : 10000;
            if (base < 50) {
                toast({
                    title: t("price.errorTitle"),
                    message: t("price.errorMin"),
                    haptic: "error",
                });

                return;
            }
            await updateSettings({
                priceSettings: {
                    basePrice: base,
                    attachmentPercentage: values.attachmentPercentage
                        ? Number(values.attachmentPercentage)
                        : 10,
                    videoPercentage: values.videoPercentage
                        ? Number(values.videoPercentage)
                        : 10,
                    imagePercentage: values.imagePercentage
                        ? Number(values.imagePercentage)
                        : 10,
                },
            });
            router.back();
        } catch (error) {
            console.error(error);
           toast({
                title: t("price.errorTitle"),
                message: t("price.errorGeneric"),
                haptic: "error",
            });

        }
    };

    const LoadingSkeleton = () => (
        <VStack gap="$6" flex={1}>
        {[
            t("price.basePriceTitle"),
            t("price.attachmentTitle"),
            t("price.videoTitle"),
            t("price.imageTitle"),
        ].map((title, idx) => (
                
                <Fragment key={idx}>
                    <GlueBox px="$1" py="$2">
                        <Text fontSize={16} fontWeight="$bold">
                            {title}
                        </Text>
                        <SkeletonBox
                            width="100%"
                            height={48}
                            borderRadius="$lg"
                            mt="$2"
                        />
                    </GlueBox>
                </Fragment>
            ))}
        </VStack>
    );

    const ContainerDinamic = () => (
        <VStack style={styles.containerDinamic}>
            <Paragraph size="lg" color="$gray400">
                {t("price.dynamicLabel")}
            </Paragraph>
        </VStack>
    );

    return (
        <BaseContainer>
            <VStack flex={1} gap="$4">
                <HeaderContainer title={t("price.title")} />

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {isLoading ? (
                        <LoadingSkeleton />
                    ) : (
                        <>
                            <VStack px="$1" gap="$4" mt="$2">
                                <GlueBox>
                                   <Paragraph>
                                        {t("price.description")}
                                    </Paragraph>


                                </GlueBox>

                                <GlueBox>
                                    <Title>{t("price.basePriceTitle")}</Title>
                                    <ContainerDinamic />
                                </GlueBox>

                                <GlueBox>
                                   <PercentageSelect
                                        title={t("price.attachmentTitle")}
                                        description={t("price.attachmentDescription")}
                                        placeholder="10%"
                                        value={values.attachmentPercentage}
                                        onChangeText={(v) => setValues((prev) => ({
                                            ...prev,
                                            attachmentPercentage: v,
                                    }))}
                                    />          

                                </GlueBox>

                                <GlueBox>
                                    <PercentageSelect
                                        title={t("price.videoTitle")}
                                        description={t("price.videoDescription")}
                                        placeholder="10%"
                                        value={values.videoPercentage}
                                        onChangeText={(v) => setValues((prev) => ({
                                            ...prev,
                                            videoPercentage: v,
                                        }))}
                                    />

                                </GlueBox>

                                <GlueBox>
                                    <PercentageSelect
                                        title={t("price.imageTitle")}
                                        description={t("price.imageDescription")}
                                        placeholder="10%"
                                        value={values.imagePercentage}
                                        onChangeText={(v) => setValues((prev) => ({
                                            ...prev,
                                            imagePercentage: v,
                                        }))}
                                    />

                                </GlueBox>

                                <Notice
                                    title={t("price.dynamicNotice.title")}
                                    description={t("price.dynamicNotice.description")}
                                    iconName="alert-circle"
                                    iconColor={Colors.primaryDefault}
                                    textColor={Colors.gray600}
                                    backgroundColor="$primaryLight"
                                />

                            </VStack>
                        </>
                    )}
                </ScrollView>

                <GlueBox px="$1" pb="$4">
                    
                    <Button onPress={handleSave}>
                        <ButtonText size="lg">{t("price.saveButton")}</ButtonText>
                    </Button>

                </GlueBox>
            </VStack>
        </BaseContainer>
    );
}

const styles = StyleSheet.create({
    scrollContent: {
        paddingBottom: 36,
    },
    containerDinamic: {
        paddingVertical: 6,
        height: 58,
        marginTop: 10,
        borderWidth: 1,
        borderColor: "#999",
        borderRadius: 10,
        justifyContent: "center",
        paddingLeft: 8,
    },
});
