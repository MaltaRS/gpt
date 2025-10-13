import React from "react";

import { VStack, HStack, Box } from "@/gluestackComponents";

import { SkeletonBox } from "@/components/ui/SkeletonBox";

export const ProfileSkeleton = () => {
    return (
        <VStack width={360} gap="$4">
            <HStack
                width="100%"
                alignItems="center"
                
            >
                <SkeletonBox width={82} height={82} borderRadius={100} />
                <VStack mr="$16" ml="$4" alignItems="center" space="sm">
                    <SkeletonBox width={120} height={8} borderRadius={4} />
                    <SkeletonBox width={120} height={8} borderRadius={4} />
                    <SkeletonBox width={120} height={8} borderRadius={4} />
                </VStack>
              
                    <SkeletonBox width={42} height={42} borderRadius={84} />
              
            </HStack>



            <HStack bg="$gray100" borderRadius="$full" p="$2">
                <HStack width="100%" justifyContent="space-around">
                    <SkeletonBox width={120} height={32} borderRadius={100} />
                    <SkeletonBox width={120} height={32} borderRadius={100} />
                </HStack>
            </HStack>

            <VStack gap="$4">
                <SkeletonBox width={120} height={24} borderRadius={4} />
                <SkeletonBox width={360} height={100} borderRadius={8} />

                <VStack gap="$2">
                    <SkeletonBox width={150} height={24} borderRadius={4} />
                    <HStack flexWrap="wrap" gap="$2">
                        {[1, 2, 3].map((i) => (
                            <SkeletonBox
                                key={i}
                                width={100}
                                height={32}
                                borderRadius={100}
                            />
                        ))}
                    </HStack>
                </VStack>

                <VStack gap="$2">
                    <SkeletonBox width={150} height={24} borderRadius={4} />
                    <HStack flexWrap="wrap" gap="$2">
                        {[1, 2].map((i) => (
                            <SkeletonBox
                                key={i}
                                width={48}
                                height={48}
                                borderRadius={8}
                            />
                        ))}
                    </HStack>
                </VStack>

            </VStack>

            <Box
                position="absolute"
                bottom={0}
                left={0}
                right={0}
                bg="$background0"
                width="100%"
                borderTopColor="$gray200"
                p="$4"
            >
                <SkeletonBox width={360} height={56} borderRadius={100} />
            </Box>
        </VStack>
    );
};
