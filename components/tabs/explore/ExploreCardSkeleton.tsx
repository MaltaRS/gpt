import React from "react";
import { ViewStyle } from "react-native";

import { VStack, HStack, Card, Pressable } from "@/gluestackComponents";
import { SkeletonBox } from "@/components/utils/SkeletonBox";

export const ExploreCardSkeleton = ({ style }: { style?: ViewStyle }) => {
    return (
        <Pressable mb="$3" ml="$2" style={style}>
            <Card
                variant="ghost"
                p="$3"
                bgColor="#FFF"
                borderColor="$gray100"
                borderWidth={0.5}
                rounded="$2xl"
                elevation={0}
                overflow="hidden"
                position="relative"
            >
                <SkeletonBox
                    width={24}
                    height={24}
                    borderRadius={100}
                    style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        zIndex: 10,
                    }}
                />

                <VStack alignItems="center" gap="$3">
                    <SkeletonBox
                        width="100%"
                        height={120}
                        borderRadius={100}
                        style={{ aspectRatio: 1 }}
                    />

                    <SkeletonBox width="60%" height={20} borderRadius={6} />

                    <SkeletonBox width="40%" height={14} borderRadius={4} />

                    <SkeletonBox
                        width="80%"
                        height={36}
                        borderRadius={12}
                        style={{ marginTop: 4 }}
                    />
                </VStack>
            </Card>
        </Pressable>
    );
};