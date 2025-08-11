import React from "react";

import {
    HStack,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    VStack,
    Divider,
    Pressable,
} from "@/gluestackComponents";

import { Text, Title, Caption, Heading, Label, Paragraph } from "@/components/typography";

import { MaterialIcons } from "@expo/vector-icons";
import { handleFavorite } from "@/utils/favorites";
import { useQueryClient } from "@tanstack/react-query";

type SavedSearchCardProps = {
    id: string;
    name: string;
    icon: string;
    tags?: string[];
    index: number;
    verifiedAt?: string;
    isFavorited?: boolean;
    showFavorite?: boolean;
    onPress: () => void;
};

export const SavedSearchCard = ({
    id,
    name,
    icon,
    tags,
    index,
    verifiedAt,
    isFavorited,
    showFavorite,
    onPress,
}: SavedSearchCardProps) => {
    const queryClient = useQueryClient();
    const sanitizedName = name.length > 20 ? `${name.slice(0, 20)}...` : name;

    const handleFavoritePress = () => {
        if (!id || !showFavorite) return;
        handleFavorite({
            id,
            isFavorited: !!isFavorited,
            queryClient,
        });
    };

    return (
        <Pressable key={index} onPress={onPress}>
            <HStack
                gap="$2"
                justifyContent="center"
                alignItems="center"
                pr="$2"
                pl="$0"
            >
                <HStack gap="$3" flex={1}>
                    <Avatar
                        width={64}
                        height={64}
                        rounded="$full"
                        bgColor="$gray200"
                    >
                        <AvatarFallbackText fontSize={24}>
                            {name}
                        </AvatarFallbackText>
                        {icon && (
                            <AvatarImage
                                source={
                                    icon
                                        ? {
                                              uri: icon,
                                          }
                                        : undefined
                                }
                                alt={`Foto de perfil de ${name}`}
                            />
                        )}
                    </Avatar>
                    <VStack justifyContent="space-between" flex={1}>
                        <HStack
                            alignItems="center"
                            justifyContent="space-between"
                            gap="$2"
                            flex={1}
                            mt="$2"
                        >
                            <VStack gap={2} flex={1}>
                                <HStack>
                                    <Title>{sanitizedName}</Title>
                                    {verifiedAt && (
                                        <MaterialIcons
                                            name="verified"
                                            size={12}
                                            color="#00A8FF"
                                            style={{ marginLeft: 6 }}
                                        />
                                    )}
                                </HStack>

                                <Caption flexWrap="wrap">
                                    {tags && tags.length > 0
                                        ? tags.slice(0, 2).join(", ")
                                        : "Nenhumas"}
                                </Caption>
                            </VStack>
                            <HStack bg="#00a8ff">
                                <Title>{sanitizedName}</Title>
                            </HStack>
                        </HStack>
                        <Divider />
                    </VStack>
                </HStack>
            </HStack>
        </Pressable>
    );
};
