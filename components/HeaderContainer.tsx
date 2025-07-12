import React from "react";

import { useRouter } from "expo-router";

import { Box as GlueBox, HStack, Text, Pressable } from "@/gluestackComponents";

import { GoBack } from "@/components/utils/GoBack";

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
        <GlueBox bg="$white" borderBottomWidth={0} paddingVertical={0}>
            <HStack justifyContent="space-between" alignItems="center">
                <GoBack onPress={onBackPress ?? (() => router.back())} />

                {showTitle && (
                    <Text
                        flex={1}
                        textAlign="center"
                        fontFamily="$Inter_600SemiBold"
                        fontSize={16}
                        color="$gray800"
                        lineHeight={24}
                    >
                        {title}
                    </Text>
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
