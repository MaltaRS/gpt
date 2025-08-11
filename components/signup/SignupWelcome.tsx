import { VStack, Text, Box, ButtonText } from "@/gluestackComponents";

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";

import SignupSvg from "@/assets/icons/signup.svg";
import { BaseContainer } from "@/components/ui/BaseContainer";

interface SignupWelcomeProps {
    onFinish: () => void;
}

export const SignupWelcome = ({ onFinish }: SignupWelcomeProps) => {
    const { t } = useTranslation();

    return (
        <BaseContainer
            flex={1}
            justifyContent="space-between"
            alignItems="center"
            py="$4"
        >
            <VStack
                flex={1}
                justifyContent="center"
                alignItems="center"
                w="100%"
            >
                <Box alignItems="center" justifyContent="center" mb="$2">
                    <SignupSvg width={300} height={300} />
                </Box>
                <VStack alignItems="center" gap="$2">
                    <Text
                        fontSize="$2xl"
                        fontWeight="$bold"
                        textAlign="center"
                        color="#222"
                    >
                        {t("signup.welcome.title", "Cadastro completo!")}
                    </Text>
                    <Text fontSize="$md" textAlign="center" color="#555">
                        {t(
                            "signup.welcome.subtitle",
                            "Você está pronto para começar a usar o Dimber.",
                        )}
                    </Text>
                </VStack>
            </VStack>
            <Button
                mt="$8"
                alignSelf="center"
                onPress={onFinish}
                size="lg"
                mx="$2"
            >
                <ButtonText
                    fontWeight="$bold"
                    textAlign="center"
                    fontSize="$xl"
                    color="white"
                >
                    {t("signup.welcome.cta", "Vamos lá!")}
                </ButtonText>
            </Button>
        </BaseContainer>
    );
};
