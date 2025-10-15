import {VStack, Text, Box, ButtonText, useToken} from "@/gluestackComponents";

import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/Button";

import SignupSvg from "@/assets/icons/signup.svg";
import { BaseContainer } from "@/components/ui/BaseContainer";
import { Description, Title } from "../typography";

interface SignupWelcomeProps {
    onFinish: () => void;
}

export const SignupWelcome = ({ onFinish }: SignupWelcomeProps) => {
    const { t } = useTranslation();

    return (
        <BaseContainer>
            <VStack
                flex={1}
                justifyContent="center"
                alignItems="center"
                w="100%"
            >
                <Box alignItems="center" justifyContent="center" mb="$2" > 
                    <SignupSvg width={300} height={300} />
                </Box>
                <VStack alignItems="center" gap="$2">
                    <Title
                        size="2xl"
                        fontWeight="$bold" >
                        {t("signup.welcome.title")}
                    </Title>
                    <Description fontSize="$md" textAlign="center">
                        {t(
                            "signup.welcome.subtitle"
                        )}
                    </Description>
                </VStack>
            </VStack>
            <Button
                mt="$8"
                alignSelf="center"
                onPress={onFinish}
                mx="$2"
            >
                <ButtonText color="#textPrimary" >
                    {t("signup.welcome.cta")}
                </ButtonText>
            </Button>
        </BaseContainer>
    );
};
