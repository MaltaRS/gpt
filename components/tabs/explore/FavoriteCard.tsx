import {Avatar, AvatarFallbackText, AvatarImage, AvatarBadge, Text, Pressable, Box, useToken} from "@/gluestackComponents";
import { ProfileName } from "@/components/typography";

export type FavoriteCardProps = {
    icon: string;
    name: string;
    isOnline: boolean;
    positionRank?: number; 
    onPress: () => void;
};

export const FavoriteCard = ({
    icon,
    name,
    isOnline,
    positionRank = 5,
    onPress,
}: FavoriteCardProps) => {
    return (
        <Pressable onPress={onPress} width={80} height={104} alignItems="center">
            <Box position="relative">
                <Avatar size="xl">
                    <AvatarFallbackText >{name}</AvatarFallbackText>
                    <AvatarImage
                        source={icon ? { uri: icon } : undefined}
                        alt="Foto de perfil"
                    />
                    {isOnline && <AvatarBadge/>} 
                </Avatar>

                {positionRank !== undefined && (
                    <Box
                        position="absolute"
                        top={1}
                        right={-2}
                        bg="$primaryDefault"
                        px={4}
                        py={1}
                        borderBottomLeftRadius={8}
                        borderTopRightRadius={10}
                        zIndex={1}
                    >
                        <Text fontSize={10} fontWeight="bold" color="$white">
                            {positionRank}º
                        </Text>
                    </Box>
                )}
            </Box>

            <ProfileName 
                width="$full"
                maxWidth={82}
                color="$textPrimary"
                textAlign="center"
                fontFamily="$Inter_500Medium"
                numberOfLines={1}
                size="sm"
                mt="$1.5"
            >
                {name}
            </ProfileName>
        </Pressable>
    );
};
