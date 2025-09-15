import { Heading, Paragraph } from "@/components/typography";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Button } from "@/components/ui/Button";
import { ButtonText, VStack } from "@/gluestackComponents";

import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

const AwaitingApprovalScreen = () => {
    const router = useRouter();
      const { t } = useTranslation();
    
    return (
        <BaseContainer px="$4" py="$6">
            <VStack
                gap="$4"
                flex={1}
                alignItems="center"
                justifyContent="center"
            >
                <Heading level={1} textAlign="center">
                       {t("awaitingApproval.title")}
                </Heading>
                <Paragraph textAlign="center">
                   {t("awaitingApproval.description")}
                </Paragraph>
                <VStack gap="$3" w="100%" mt="$4">
                    <Button onPress={() => router.replace("/(tabs)/explore")}>
                       <ButtonText>{t("awaitingApproval.continueButton")}</ButtonText>
                    </Button>
                </VStack>
            </VStack>
        </BaseContainer>
    );
};

export default AwaitingApprovalScreen;
