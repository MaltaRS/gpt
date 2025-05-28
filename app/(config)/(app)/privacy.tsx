import { useRef, useState, useEffect, Fragment } from "react";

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

import {
    GetAllPrivacySections,
    IPrivacySection,
} from "@/connection/privacy/PrivacyConnection";

import { PolicySkeleton } from "@/components/skeletons/PolicySkeleton";

const TermsScreen = () => {
    const { t } = useTranslation();
    const scrollViewRef = useRef<ScrollView>(null);
    const [sectionPositions, setSectionPositions] = useState<{
        [key: string]: number;
    }>({});
    const [showBackToTop, setShowBackToTop] = useState(false);
    const [sections, setSections] = useState<IPrivacySection[]>([]);
    const [loading, setLoading] = useState(true);

    // Load initial data
    useEffect(() => {
        const loadData = async () => {
            try {
                const privacySections = await GetAllPrivacySections();
                setSections(privacySections);
            } catch (error) {
                console.error("Error loading privacy data:", error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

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
        <BaseContainer backgroundColor="$gray50">
            <ScrollView
                ref={scrollViewRef}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
            >
                <HeaderContainer title={t("Política de Privacidade")} />
                <Text fontSize="$md" fontWeight="$bold" mb="$1" px="$4" mt="$2">
                    {t("Índice")}
                </Text>
                {loading ? (
                    <PolicySkeleton />
                ) : (
                    <Fragment>
                        <Box mb="$2" px="$4">
                            {sections.map((section) => (
                                <TouchableOpacity
                                    key={section.id}
                                    onPress={() => handlePress(section.id)}
                                    style={{ paddingVertical: 8 }}
                                >
                                    <Text
                                        fontSize="$sm"
                                        color="#007AFF"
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
                                px="$4"
                            >
                                <Text fontSize="$md" fontWeight="$bold" mb="$3">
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
                                                fontSize="$sm"
                                                lineHeight="$xl"
                                                mr="$2"
                                            >
                                                {"•"}
                                            </Text>
                                            <Text
                                                flex={1}
                                                fontSize="$sm"
                                                lineHeight="$sm"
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
                        backgroundColor: "#007AFF",
                        paddingVertical: 10,
                        paddingHorizontal: 12,
                        borderRadius: 20,
                        elevation: 4,
                    }}
                    onPress={scrollToTop}
                >
                    <Text color="#FFF" fontSize="$sm">
                        {t("Voltar ao topo")}
                    </Text>
                </TouchableOpacity>
            )}
        </BaseContainer>
    );
};

export default TermsScreen;
