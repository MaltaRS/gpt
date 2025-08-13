import {
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    AvatarBadge,
    Text,
    Pressable,
    Box,
} from "@/gluestackComponents";
import { Title } from "@/components/typography";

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
                    {isOnline && <AvatarBadge />}
                </Avatar>

                {positionRank !== undefined && (
                    <Box
                        position="absolute"
                        top={1}
                        right={-2}
                        bg="#00A8FF"
                        px={4}
                        py={1}
                        borderBottomLeftRadius={8}
                        borderTopRightRadius={10}
                        zIndex={1}
                    >
                        <Text fontSize={10} fontWeight="bold" color="#FFF">
                            {positionRank}º
                        </Text>
                    </Box>
                )}
            </Box>

            <Title
                width="$full"
                maxWidth={82}
                textAlign="center"
                fontFamily="$Inter_500Medium"
                numberOfLines={1}
                size="xs"
                mt="$2"
            >
                {name}
            </Title>
        </Pressable>
    );
};
