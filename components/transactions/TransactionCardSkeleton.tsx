import React from "react";
import { View } from "react-native";
import { HStack, VStack, Divider, Box } from "@/gluestackComponents";
import { SkeletonBox } from "@/components/utils/SkeletonBox";

export const TransactionCardSkeleton = () => {
    return (
        <View>
            <HStack
                gap="$4"
                px="$1"
                alignItems="center"
                justifyContent="space-between"
                style={{ width: "100%", marginTop: 10 }}
                className="bg-white"
            >
                <Box
                    width={36}
                    height={36}
                    borderRadius={18}
                    alignItems="center"
                    justifyContent="center"
                    style={{
                        backgroundColor: "#E4EAF1", // cor de fundo tipo placeholder
                    }}
                >
                    <SkeletonBox width={22} height={22} borderRadius={11} />
                </Box>
                <HStack
                    borderBottomWidth={1}
                    borderColor="#E4EAF1"
                    py="$4"
                    alignItems="center"
                    width="87%"
                    justifyContent="space-between"
                >
                    <VStack>
                        <SkeletonBox width={120} height={16} style={{ marginBottom: 8, borderRadius: 5 }} />
                        <SkeletonBox width={90} height={12} borderRadius={4} />
                    </VStack>
                    <VStack alignItems="flex-end">
                        <SkeletonBox width={60} height={16} borderRadius={4} style={{ marginBottom: 7 }} />
                        <SkeletonBox width={40} height={10} borderRadius={4} />
                    </VStack>
                </HStack>
            </HStack>
            <Divider />
        </View>
    );
};
