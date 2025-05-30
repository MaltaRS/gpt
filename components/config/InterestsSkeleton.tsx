import { VStack, HStack, Box, ScrollView } from "@/gluestackComponents";
import { SkeletonBox } from "@/components/utils/SkeletonBox";

export default function InterestsSkeleton() {
    return (
        <VStack flex={1} px="$1" gap="$2" pt="$2">
            <SkeletonBox height={48} borderRadius={12} mb={12} />
            <HStack flexWrap="wrap" gap="$2" mb="$2">
                {Array(5)
                    .fill(null)
                    .map((_, i) => (
                        <SkeletonBox
                            key={i}
                            width={80}
                            height={32}
                            borderRadius={16}
                        />
                    ))}
            </HStack>
            <ScrollView flex={1} showsVerticalScrollIndicator={false}>
                <VStack space="md">
                    {Array(3)
                        .fill(null)
                        .map((_, i) => (
                            <VStack key={i} space="sm" mb="$4">
                                <SkeletonBox
                                    width={120}
                                    height={20}
                                    borderRadius={8}
                                    mb={8}
                                />
                                {Array(4)
                                    .fill(null)
                                    .map((_, j) => (
                                        <HStack
                                            key={j}
                                            alignItems="center"
                                            mb={8}
                                        >
                                            <SkeletonBox
                                                width={180}
                                                height={18}
                                                borderRadius={8}
                                            />
                                            <Box width={24} />
                                            <SkeletonBox
                                                width={24}
                                                height={24}
                                                borderRadius={12}
                                            />
                                        </HStack>
                                    ))}
                            </VStack>
                        ))}
                </VStack>
            </ScrollView>
            <SkeletonBox height={48} borderRadius={12} mt={16} />
        </VStack>
    );
}
