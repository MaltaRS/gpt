import { HStack, VStack, Box, Text, Divider } from "@/gluestackComponents";

import Answer from "@/assets/icons/appIcons/answer.svg";
import Config from "@/assets/icons/appIcons/config.svg";
import Refund from "@/assets/icons/appIcons/refund.svg";
import Schedule from "@/assets/icons/appIcons/schedule.svg";
import User from "@/assets/icons/appIcons/userAdd.svg";
import NewFeat from "@/assets/icons/appIcons/newFeat.svg";
import MessagePositive from "@/assets/icons/appIcons/messagePositive.svg";
import MessageNegative from "@/assets/icons/appIcons/messageNegative.svg";
import { Caption, Title, ProfileName, Paragraph, Price } from "@/components/typography";
import { Colors } from "@/constants/Colors";

import { Hand } from "lucide-react-native";

type NotificationCardProps = {
    title: string;
    description: string;
    type: string;
    read: boolean;
};

export const NotificationCard = ({
    title,
    description,
    type,
    read,
}: NotificationCardProps) => {
    const typeIcons = {
        ANSWER: <Answer />,
        CONFIG: <Config />,
        REFUND: <Refund />,
        MESSAGE_EXPIRED: <Schedule />,
        CONTACT: <User />,
        MESSAGE_POSITIVE: <MessagePositive />,
        MESSAGE_NEGATIVE: <MessageNegative />,
        PAYMENT_SUCCEEDED: <MessagePositive />,
        PAYMENT_FAILED: <MessageNegative />,
        FEATURE: <NewFeat />,
        WELCOME: <Hand color={Colors.gray700} />,
    };

    return (
        <HStack 
            gap="$4"
            alignItems="center"
            py="$1"
            px="$4"

        >
            <Box position="relative">
                <Box ml="-$2">{typeIcons[type as keyof typeof typeIcons]}</Box>
                {!read && (
                    <Box
                        position="absolute"
                        top={-8}
                        right={-8}
                        bgColor="$primaryDefault"
                        borderRadius="$full"
                        h={8}
                        w={8}
                        justifyContent="center"
                        alignItems="center"
                    />
                )}
            </Box>
            <VStack flex={1} gap="$1" mt="$2">
                <Title
                    size="md"

                >
                    {title}
                </Title>
                <Paragraph size="sm"  color="$gray700">
                    {description}
                </Paragraph>
                <Divider mt="$3"/>
            </VStack>
        </HStack>
    );
};
