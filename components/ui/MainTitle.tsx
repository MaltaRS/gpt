import { Box, HStack, Pressable, Text, Icon } from "@/gluestackComponents";
import { useToken } from "@gluestack-style/react";
import { Colors, colorVar } from "@/constants/Colors";

import { ProfileName, Paragraph, Title, Heading } from "@/components/typography";


import { Bell, Search } from "lucide-react-native";

type MainTitleProps = {
    title?: string;
    onPressNotifications: () => void;
    onPressSearch?: () => void;
    notificationsCount: number;
    hide?: boolean;
    logo?: React.ReactNode;
};

export const MainTitle = ({
    title,
    logo,
    onPressNotifications,
    onPressSearch,
    notificationsCount,
    hide = false,
}: MainTitleProps) => {
    const [text900, background100] = useToken("colors", ["text900", "background100"]);
    return (
        <HStack justifyContent="space-between" alignItems="center" zIndex={3}>
            <HStack alignItems="center" gap="$2">
                {logo}
                {title && (
                    <Heading 
                        size="2xl"
                    >
                        {title}
                    </Heading>
                )}
            </HStack>
            {!hide && (
                <HStack gap="$4">
                    <Pressable onPress={onPressSearch}>
                    <Icon as={Search} size="xl" color="$background900" />
                    </Pressable>
                </HStack>    
                     )}
                 <HStack gap="$4">
                    <Pressable onPress={onPressNotifications} pr={6}>
                        <Box position="relative">
                            <Icon as={Bell} size="xl" color="$background900" />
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
                                        color="$text0"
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
                </HStack>
           
        </HStack>
    );
};
