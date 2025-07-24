import React from "react";
import { View } from "react-native";
import { HStack, VStack, Divider } from "@/gluestackComponents";
import { SkeletonBox } from "@/components/utils/SkeletonBox";

export const TransactionCardSkeleton = () => {
    return (
        <View>
            <HStack
                style={{
                    alignItems: "center",
                    width: "100%",
                    justifyContent: "space-between",
                    marginTop: 20,
                }}
                className="bg-white mr-4"
            >
                <HStack
                    style={{
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    <SkeletonBox
                        width={36}
                        height={36}
                        style={{ marginRight: 2, borderRadius: 18 }}
                    />
                    <VStack style={{ marginLeft: 12 }} gap="$2">
                        <SkeletonBox width={120} height={20} />
                        <SkeletonBox
                            width={150}
                            height={16}
                            style={{ marginTop: 4 }}
                        />
                    </VStack>
                </HStack>
                <VStack alignItems="flex-end" gap="$1">
                    <SkeletonBox width={80} height={20} />
                    <SkeletonBox width={60} height={16} />
                </VStack>
            </HStack>
            <Divider />
        </View>
    );
};
