import { VStack, HStack, Box, Pressable } from "@/gluestackComponents";

import { SkeletonBox } from "@/components/ui/SkeletonBox";

export default function CategoriesSkeleton() {
    return (
        <VStack space="md">
            {[1, 2].map((_, i) => (
                <VStack key={i} space="sm" mb="$4">
                    <SkeletonBox
                        width={100}
                        height={20}
                        borderRadius={8}
                        style={{ marginBottom: 4 }}
                    />
                    <Box height={1} bg="$gray200" style={{ marginBottom: 8 }} />
                    {[1, 2, 3, 4].map((_, j) => (
                        <Pressable key={j} py="$2">
                            <HStack
                                justifyContent="space-between"
                                alignItems="center"
                            >
                                <SkeletonBox
                                    width={120}
                                    height={16}
                                    borderRadius={6}
                                />
                                <Box
                                    width={20}
                                    height={20}
                                    borderRadius={10}
                                    borderWidth={2}
                                    borderColor="$gray400"
                                    bg="transparent"
                                    alignItems="center"
                                    justifyContent="center"
                                />
                            </HStack>
                        </Pressable>
                    ))}
                </VStack>
            ))}
        </VStack>
    );
}
