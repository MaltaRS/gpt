import { useRef, useState, Fragment } from "react";
import { useQuery } from "@tanstack/react-query";

import { Colors } from "@/constants/Colors";

import {
    ScrollView,
    TouchableOpacity,
    LayoutChangeEvent,
    NativeSyntheticEvent,
    NativeScrollEvent,
} from "react-native";

import { Text, Box } from "@/gluestackComponents";

import { useTranslation } from "react-i18next";

import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";

import { GetAllFaqSections } from "@/connection/faq/FaqConnection";
import { PolicySkeleton } from "@/components/skeletons/PolicySkeleton";

const TermsScreen = () => {
    const { t } = useTranslation();

    const scrollViewRef = useRef<ScrollView>(null);

    const [sectionPositions, setSectionPositions] = useState<{
        [key: string]: number;
    }>({});
    const [showBackToTop, setShowBackToTop] = useState(false);

    const {
        data: sections = [],
        isLoading: loading,
        error,
    } = useQuery({
        queryKey: ["faqSections"],
        queryFn: GetAllFaqSections,
    });

    const handleLayout = (event: LayoutChangeEvent, id: number | string) => {
        const { y } = event.nativeEvent.layout;
        const stringId = id.toString();
        setSectionPositions((prev) => ({ ...prev, [stringId]: y }));
    };

    const handlePress = (id: number | string) => {
        const stringId = id.toString();
        const position = sectionPositions[stringId];
        if (position !== undefined) {
            scrollViewRef.current?.scrollTo({
                y: position - 10,
                animated: true,
            });
        }
    };

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const offsetY = event.nativeEvent.contentOffset.y;
        setShowBackToTop(offsetY > 200);
    };

    const scrollToTop = () => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    };

    return (
        <BaseContainer>
            <HeaderContainer title={t("Termos de Serviço do Dimber")} />

            <ScrollView
                ref={scrollViewRef}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
            >
                <Text
                    size="md"
                    fontFamily="Inter_700Bold"
                    mb="$1"
                    px="$1"
                    mt="$6"
                >
                    {t("Índice")}
                </Text>
                {loading ? (
                    <PolicySkeleton />
                ) : error ? (
                    <Text color="red">Erro ao carregar termos de serviço</Text>
                ) : (
                    <Fragment>
                        <Box mb="$2" px="$1">
                            {sections.map((section) => (
                                <TouchableOpacity
                                    key={section.id}
                                    onPress={() => handlePress(section.id)}
                                    style={{ paddingVertical: 4 }}
                                >
                                    <Text
                                        size="sm"
                                        fontFamily="Inter_400Regular"
                                        color="#0097E6"
                                        lineHeight="$sm"
                                    >
                                        {section.title}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </Box>
                        {sections.map((section) => (
                            <Box
                                key={section.id}
                                onLayout={(event) =>
                                    handleLayout(event, section.id)
                                }
                                mb="$2"
                                px="$1"
                            >
                                <Text
                                    size="sm"
                                    fontFamily="Inter_700Bold"
                                    color="$gray800"
                                    mb="$3"
                                >
                                    {section.title}
                                </Text>
                                {section.contents
                                    .slice(0, 5)
                                    .map((paragraph: string, idx: number) => (
                                        <Box
                                            key={idx}
                                            flexDirection="row"
                                            alignItems="flex-start"
                                            mb="$2"
                                        >
                                            <Text
                                                size="sm"
                                                fontFamily="Inter_400Regular"
                                                lineHeight="$xl"
                                                mr="$2"
                                                color="$gray700"
                                            >
                                                {"•"}
                                            </Text>
                                            <Text
                                                flex={1}
                                                size="sm"
                                                fontFamily="Inter_400Regular"
                                                lineHeight="$sm"
                                                color="$gray700"
                                            >
                                                {paragraph}
                                            </Text>
                                        </Box>
                                    ))}
                            </Box>
                        ))}
                    </Fragment>
                )}
            </ScrollView>

            {showBackToTop && (
                <TouchableOpacity
                    style={{
                        position: "absolute",
                        bottom: 30,
                        right: 20,
                        backgroundColor: Colors.primaryDefault,
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                        borderRadius: 20,
                        elevation: 4,
                    }}
                    onPress={scrollToTop}
                >
                    <Text color="#FFF" size="sm" fontFamily="Inter_500Medium">
                        {t("Voltar ao topo")}
                    </Text>
                </TouchableOpacity>
            )}
        </BaseContainer>
    );
};

export default TermsScreen;
