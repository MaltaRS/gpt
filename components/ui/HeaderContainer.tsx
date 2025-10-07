import React from "react";

import { useRouter } from "expo-router";

import { Box as GlueBox, HStack, Text, Pressable } from "@/gluestackComponents";

import { GoBack } from "./GoBack";

import { Paragraph, Title, Heading } from "@/components/typography";

type HeaderContainerProps = {
    title: string;
    showTitle?: boolean;
    rightIcon?: React.ComponentType<{ size: number; color: string }>;
    onBackPress?: () => void;
    onRightPress?: () => void;
    isLoading?: boolean;
};

const HeaderContainer = ({
    title,
    showTitle = true,
    rightIcon: RightIcon,
    onRightPress,
    onBackPress,
    isLoading = false,
}: HeaderContainerProps) => {
    const router = useRouter();

    return (
        <GlueBox bg="$background0" borderBottomWidth={0} paddingVertical={0}>
            <HStack justifyContent="space-between" alignItems="center">
                <GoBack onPress={onBackPress ?? (() => router.back())} />

                {showTitle && (
                    <Title
                        size="md"
                        flex={1}
                        textAlign="center"

                    >
                        {title}
                    </Title>
                )}

                {RightIcon && onRightPress ? (
                    <Pressable
                        onPress={onRightPress}
                        disabled={isLoading}
                        p="$2"
                    >
                        <RightIcon size={24} color="$primaryDefault" />
                    </Pressable>
                ) : showTitle ? (
                    <GlueBox width={40} />
                ) : null}
            </HStack>
        </GlueBox>
    );
};

export default HeaderContainer;
