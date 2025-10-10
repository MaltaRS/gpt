import {VStack, Text, Box, ButtonText, useToken} from "@/gluestackComponents";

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
                        size="2xl"
                        fontWeight="$bold"
                        textAlign="center"
                        color="$background0"
                    >
                        {t("signup.welcome.title")}
                    </Text>
                    <Text fontSize="$md" textAlign="center" color="$background0">
                        {t(
                            "signup.welcome.subtitle"
                        )}
                    </Text>
                </VStack>
            </VStack>
            <Button
                mt="$8"
                alignSelf="center"
                onPress={onFinish}
                mx="$2"
            >
                <ButtonText

                >
                    {t("signup.welcome.cta")}
                </ButtonText>
            </Button>
        </BaseContainer>
    );
};
