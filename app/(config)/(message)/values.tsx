import { useState, useEffect, useRef, Fragment } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import TitleInfo from "@/components/utils/TitleInfo";
import { Colors } from "@/constants/Colors";

import {
  VStack,
  HStack,
  Text,
  Box as GlueBox,
  Divider,
  ButtonText,
} from "@/gluestackComponents";
import HeaderContainer from "@/components/HeaderContainer";
import { BaseContainer } from "@/components/BaseContainer";
import { PriceInput } from "@/components/tabs/config/PriceInput";
import { PercentageSelect } from "@/components/tabs/config/PercentageSelect";
import { SkeletonBox } from "@/components/utils/SkeletonBox";
import { Button } from "@/components/ui/Button";
import { useSettings } from "@/hooks/SettingsHook";
import { toast } from "burnt";
import { Notice } from "@/components/utils/Notice";

export default function ConfigDefinedValueMsgScreen() {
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
        attachmentPercentage: ps?.attachmentPercentage?.toString() ?? "",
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
          title: "Erro",
          message: "O valor mínimo da base de preço é de R$ 0,50",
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
        title: "Erro",
        message: "Não foi possível salvar os valores. Tente novamente.",
        haptic: "error",
      });
    }
  };

  const LoadingSkeleton = () => (
    <VStack gap="$6" flex={1}>
      {["Base de preço", "Anexo", "Vídeo", "Imagem"].map((title, idx) => (
        <Fragment key={idx}>
          <GlueBox px="$1" py="$2">
            <Text fontSize={16} fontWeight="$bold">
              {title}
            </Text>
            <SkeletonBox width="100%" height={48} borderRadius="$lg" mt="$2" />
          </GlueBox>
        </Fragment>
      ))}
    </VStack>
  );


  const ContainerDinamic = () => (
    <VStack style={styles.containerDinamic}>
        <Text fontSize="$lg" >*Dinâmico</Text>
    </VStack>
  );

   

  return (
    <BaseContainer>
      <VStack flex={1} gap="$4">
        <HeaderContainer title="Definir Valores" />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <>  
            
            <VStack px="$1" gap="$4" mt="$2" >
              <GlueBox>
                <Text fontSize="$sm" color="$gray800" fontFamily="$Inter_400Regular">
                  Defina o valor que você deseja cobrar por cada interação.
                </Text>
              </GlueBox>

              <GlueBox>
                <TitleInfo title="Base de preço " />
                <ContainerDinamic />
              </GlueBox>
              
              <GlueBox >
                <PercentageSelect
                  title="Anexo"
                  description="Porcentagem extra a ser cobrada por anexo"
                  placeholder="10%"
                  value={values.attachmentPercentage}
                  onChangeText={(v) =>
                    setValues((prev) => ({ ...prev, attachmentPercentage: v }))
                  }
                />
              </GlueBox>

              <GlueBox >
                <PercentageSelect
                  title="Video"
                  description="Porcentagem extra a ser cobrada por vídeo"
                  placeholder="10%"
                  value={values.videoPercentage}
                  onChangeText={(v) =>
                    setValues((prev) => ({ ...prev, videoPercentage: v }))
                  }
                />
              </GlueBox>
              
              <GlueBox>
                <PercentageSelect
                  title="Imagem" 
                  description="Porcentagem extra a ser cobrada por imagem"
                  placeholder="10%"
                  value={values.imagePercentage}
                  onChangeText={(v) =>
                    setValues((prev) => ({ ...prev, imagePercentage: v }))
                  }
                />
              </GlueBox>

            <Notice
                  title="Preço Dinâmico!"
                  description="O preço será gerado dinâmicamente de acordo com oferta, demanda com base nas leituras e recebimentos de mensagem"
                  iconName="alert-circle"
                  iconColor={Colors.blue500}
                  borderLeftColor={Colors.blue400}
                  backgroundColor={Colors.blue50}
              />
              </VStack>
            </>
          )}
        </ScrollView>


        



        <GlueBox px="$1" pb="$4">
          <Button onPress={handleSave}>
            <ButtonText    
              textAlign="center"
              fontFamily="$Inter_600SemiBold"
              size="lg"
              lineHeight={24}
              letterSpacing={0.2} >
                Salvar
            </ButtonText>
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
