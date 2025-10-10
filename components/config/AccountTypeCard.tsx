import {VStack, HStack, Text, Box, Pressable, useToken} from "@/gluestackComponents";
import { SvgProps } from "react-native-svg";

import { Colors } from "@/constants/Colors";
import { Paragraph, Title } from "../typography";
interface AccountTypeCardProps {
    title: string;
    description: string;
    icon: React.FC<SvgProps>;
    isSelected: boolean;
    onSelect: () => void;
}

export const AccountTypeCard = ({
    title,
    description,
    icon: Icon,
    isSelected,
    onSelect,
}: AccountTypeCardProps) => {
    return (
        <Pressable onPress={onSelect}>
            <VStack borderWidth={1} borderRadius="$lg" p="$4" borderColor="$gray300">
                <HStack alignItems="center" gap="$4">
                    <Icon width={26} height={26} color={Colors.gray800}  />
                    <Title>
                        {title}
                    </Title>
                </HStack>
                <HStack
                    mt="$3"
                    alignItems="center"
                    justifyContent="space-between"
                >
                    <Paragraph flex={1} >
                        {description}
                    </Paragraph>
                    <Box minWidth={30} alignItems="center">
                        <Box
                            width={20}
                            height={20}
                            borderRadius="$full"
                            borderWidth={2}
                            borderColor="$primaryDefault"
                            justifyContent="center"
                            alignItems="center"
                        >
                            {isSelected && (
                                <Box
                                    width={8}
                                    height={8}
                                    bgColor="$primaryDefault"
                                    borderRadius="$full"
                                />
                            )}
                        </Box>
                    </Box>
                </HStack>
            </VStack>
        </Pressable>
    );
};