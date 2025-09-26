import React from "react";
import { useRouter } from "expo-router";
import { Colors } from "@/constants/Colors";
import { ProfileName, Tag } from "@/components/typography";
import { useTranslation } from "react-i18next";

import {
    HStack,
    VStack,
    Text,
    Avatar,
    AvatarImage,
    AvatarFallbackText,
} from "@/gluestackComponents";

import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface ProfileHeaderProps {
    name: string;
    image?: string | null;
    bio?: string | null;
    onPayments?: () => void;
    onReport?: () => void;
    donationInstitutionsId?: string;
    categories?: string[];
    city?: string;
    state?: string;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
    name,
    image,
    bio,
    categories,
    city,
    state,
}) => {
    const router = useRouter();
    const { t } = useTranslation();

    const safeName = name?.trim() || "–";

    const formatTagForDisplay = (tag: string): string => {
        switch (tag) {
            case "CHILDREN":
                return t("donations.categories.children");
            case "ANIMALS":
                return t("donations.categories.animals");
            case "EDUCATION":
                return t("donations.categories.education");
            case "HEALTH":
                return t("donations.categories.health");
            case "ENVIRONMENT":
                return t("donations.categories.environment");
            case "OTHER":
                return t("donations.categories.other");
            default:
                return tag.charAt(0) + tag.slice(1).toLowerCase();
        }
    };

    return (
        <VStack width="100%" gap="$1" px="$1">
            <HStack
                width="100%"
                justifyContent="space-between"
                alignItems="center"
            >
                <HStack flex={1} alignItems="center" gap="$4">
                    <Avatar size="xl" rounded="$lg" bg="#fff">
                        {image ? (
                            <AvatarImage
                                bg="#fff"
                                source={{ uri: image }}
                                accessibilityLabel={safeName}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    borderRadius: 12,
                                }}
                            />
                        ) : (
                            <AvatarFallbackText>
                                {safeName.charAt(0).toUpperCase()}
                            </AvatarFallbackText>
                        )}
                    </Avatar>

                    <VStack>
                        <HStack alignItems="center" gap="$1">
                            <ProfileName>{safeName}</ProfileName>
                            <MaterialIcons
                                name="verified"
                                size={12}
                                color={Colors.primaryDefault}
                            />
                        </HStack>

                        {categories?.length ? (
                            <Tag>
                                {categories
                                    .map((tag) => formatTagForDisplay(tag))
                                    .join(", ")}
                            </Tag>
                        ) : null}

                        {(city || state) && (
                            <Text
                                fontFamily="$Inter_400Regular"
                                fontSize="$xs"
                                color="$gray500"
                            >
                                {city}
                                {state ? ` - ${state}` : ""}
                            </Text>
                        )}
                    </VStack>
                </HStack>
            </HStack>

            {bio && (
                <Text
                    mt="$4"
                    fontFamily="$Inter_400Regular"
                    fontSize="$sm"
                    color="$gray700"
                    lineHeight={20}
                >
                    {bio}
                </Text>
            )}
        </VStack>
    );
};
