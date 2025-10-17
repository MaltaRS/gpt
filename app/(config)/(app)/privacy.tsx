import { useRef, useState, Fragment } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heading, Paragraph, Title } from "@/components/typography";
import {
  ScrollView,
  TouchableOpacity,
  LayoutChangeEvent,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import { Box, Text } from "@/gluestackComponents";
import { useTranslation } from "react-i18next";

import HeaderContainer from "@/components/ui/HeaderContainer";
import { BaseContainer } from "@/components/ui/BaseContainer";

import { GetAllPrivacySections } from "@/connection/privacy/PrivacyConnection";
import { PolicySkeleton } from "@/components/skeletons/PolicySkeleton";
import { useToken } from "@gluestack-style/react";

const TermsScreen = () => {
  const { t } = useTranslation();

  // resolve tokens que o RN precisa como string (sem hexa hardcoded)
  const primaryDefault = useToken("colors", "primaryDefault");

  const scrollViewRef = useRef<ScrollView>(null);

  const [sectionPositions, setSectionPositions] = useState<Record<string, number>>({});
  const [showBackToTop, setShowBackToTop] = useState(false);

  const {
    data: sections = [],
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["privacySections"],
    queryFn: GetAllPrivacySections,
  });

  const handleLayout = (event: LayoutChangeEvent, id: number | string) => {
    const { y } = event.nativeEvent.layout;
    const stringId = String(id);
    setSectionPositions((prev) => ({ ...prev, [stringId]: y }));
  };

  const handlePress = (id: number | string) => {
    const stringId = String(id);
    const position = sectionPositions[stringId];
    if (position !== undefined) {
      scrollViewRef.current?.scrollTo({ y: position - 10, animated: true });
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
      <HeaderContainer title={t("Política de Privacidade")} />

      <ScrollView
        ref={scrollViewRef}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
      >
        <Title mb="$1" px="$1" mt="$6">
          {t("Índice")}
        </Title>

        {loading ? (
          <PolicySkeleton />
        ) : error ? (
          <Text color="$negative">Erro ao carregar política de privacidade</Text>
        ) : (
          <Fragment>
            <Box mb="$2" px="$1">
              {sections.map((section) => (
                <TouchableOpacity
                  key={section.id}
                  onPress={() => handlePress(section.id)}
                  style={{ paddingVertical: 6 }}
                >
                  <Paragraph size="md" color="$primaryDefault">
                    {section.title}
                  </Paragraph>
                </TouchableOpacity>
              ))}
            </Box>

            {sections.map((section) => (
              <Box
                key={section.id}
                onLayout={(event) => handleLayout(event, section.id)}
                mb="$2"
                px="$1"
              >
                <Title size="md" mb="$3">
                  {section.title}
                </Title>

                {section.contents.slice(0, 5).map((paragraph: string, idx: number) => (
                  <Box key={idx} flexDirection="row" alignItems="flex-start" mb="$2">
                    <Paragraph size="md" mr="$2">
                      {"•"}
                    </Paragraph>
                    <Paragraph flex={1} size="md">
                      {paragraph}
                    </Paragraph>
                  </Box>
                ))}
              </Box>
            ))}
          </Fragment>
        )}
      </ScrollView>

      {showBackToTop && (
        <TouchableOpacity
          onPress={scrollToTop}
          style={{
            position: "absolute",
            bottom: 30,
            right: 20,
            backgroundColor: primaryDefault, // token resolvido
            paddingVertical: 10,
            paddingHorizontal: 12,
            borderRadius: 20,
            elevation: 4,
          }}
        >
          <Text color="$white" size="sm" fontFamily="Inter_500Medium">
            {t("Voltar ao topo")}
          </Text>
        </TouchableOpacity>
      )}
    </BaseContainer>
  );
};

export default TermsScreen;
