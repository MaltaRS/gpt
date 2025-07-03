import { Box, HStack, Text } from "@/gluestackComponents";
import { Bell } from "lucide-react-native";
import { Pressable } from "react-native";

type MainTitleProps = {
    title?: string;
    onPress: () => void;
    notificationsCount: number;
    hide?: boolean;
    logo: React.ReactNode; // <- novo
};

export const MainTitle = ({
    title,
    logo,
    onPress,
    notificationsCount,
    hide = false,
}: MainTitleProps) => {
    return (
        <HStack justifyContent="space-between" alignItems="center" zIndex={3}>
            <HStack alignItems="center" gap="$2">
                {logo}
                {title && (
                    <Text
                        fontSize={26}
                        fontFamily="$Inter_700Bold"
                        color={!hide ? "$gray800" : "#00000000"}
                    >
                        {title}
                    </Text>
                )}
            </HStack>

            {!hide && (
                <Pressable onPress={onPress}>
                    <Box position="relative">
                        <Bell size={24} color="black" />
                        {notificationsCount > 0 && (
                            <Box
                                position="absolute"
                                top={-6}
                                right={-6}
                                backgroundColor="$primaryDefault"
                                borderRadius={9999}
                                h={18}
                                w={18}
                                justifyContent="center"
                                alignItems="center"
                                zIndex={999}
                            >
                                <Text
                                    color="white"
                                    fontSize={10}
                                    fontWeight="$bold"
                                >
                                    {notificationsCount > 9
                                        ? "9+"
                                        : notificationsCount}
                                </Text>
                            </Box>
                        )}
                    </Box>
                </Pressable>
            )}
        </HStack>
    );
};
