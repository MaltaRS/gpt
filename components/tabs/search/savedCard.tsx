import type { ViewStyle } from "react-native";
import { Colors } from "@/constants/Colors";
import { useMemo } from "react";
import { Tag, ProfileName, Price } from "@/components/typography";
import {
    HStack,
    Avatar,
    AvatarFallbackText,
    AvatarImage,
    VStack,
    Pressable,
} from "@/gluestackComponents";

import { MaterialIcons } from "@expo/vector-icons";

import { useTranslation } from "react-i18next";
import { getGenderedName } from "@/utils/genderUtils";

export type SavedSearchCardProps = {
    id: string;
    icon: string;
    name: string;
    tags: string[];
    price: number;
    averageRating: number;
    ratingCount: number;
    onPress: () => void;
    isChecked?: boolean;
    createdAt?: string;
    gender?: string | null;
    liked: boolean;
    onLike: (id: string, newLikedState: boolean) => Promise<void>;
    style?: ViewStyle;
    [key: string]: any;
};

export const SavedSearchCard = ({
    id,
    icon,
    name,
    isChecked,
    tags,
    price,
    averageRating,
    ratingCount,
    createdAt,
    gender,
    onPress,
    liked: initialLiked,
    onLike,
    style,
    ...rest
}: SavedSearchCardProps) => {
    const { t } = useTranslation();
    const renderedTags = useMemo(() => {
        if (!tags || tags.length === 0) return [];
        const base = tags.slice(0, 2);
        if (!gender) return base;
        return base.map((tagName) =>
            getGenderedName(tagName, gender as "MALE" | "FEMALE"),
        );
    }, [tags, gender]);
    return (
        <Pressable {...rest} onPress={onPress} style={style}>
            <HStack
                gap="$2"
                justifyContent="center"
                alignItems="center"
                pr="$0"
                pl="$1.5"
                padding="$2"
            >
                <HStack gap="$3" alignItems="center" flex={1}>
                    <Avatar size="xl">
                        <AvatarFallbackText>{name}</AvatarFallbackText>
                        {icon && (
                            <AvatarImage
                                source={{ uri: icon }}
                                alt={t("savedSearchCard.profilePhotoAlt", {
                                    name,
                                })}
                            />
                        )}
                    </Avatar>

                    <VStack
                        justifyContent="space-between"
                        borderBottomWidth="$1"
                        borderColor="$background100"
                        flex={1}
                    >
                        <HStack
                            alignItems="center"
                            justifyContent="space-between"
                            mb="$2"
                            gap="$2"
                            flex={1}
                        >
                            <VStack gap={2} flex={1}>
                                <HStack alignItems="center">
                                    <ProfileName
                                        size="md"
                                        style={{ flexShrink: 1 }}
                                        numberOfLines={1}
                                    >
                                        {name}
                                    </ProfileName>
                                    {isChecked && (
                                        <MaterialIcons
                                            name="verified"
                                            size={12}
                                            color={Colors.primaryDefault}
                                            style={{
                                                marginLeft: 4,
                                                marginTop: 2,
                                            }}
                                        />
                                    )}
                                </HStack>

                                <Tag numberOfLines={1}>
                                    {renderedTags && renderedTags.length > 0
                                        ? renderedTags.slice(0, 2).join(", ")
                                        : t("savedSearchCard.noCategories")}
                                </Tag>
                            </VStack>

                            <HStack
                                bgColor={Colors.primaryDefault}
                                borderRadius="$full"
                                py="$2"
                                px="$4"
                            >
                                <Price size="2xs">
                                    {t("savedSearchCard.viewProfile")}
                                </Price>
                            </HStack>
                        </HStack>
                    </VStack>
                </HStack>
            </HStack>
        </Pressable>
    );
};
