import { VStack, HStack, Box } from "@/gluestackComponents";
import { SkeletonBox } from "@/components/utils/SkeletonBox";

export const PolicySkeleton = () => {
    return (
        <VStack gap="$4" px="$4" py="$4">
            {/* Índice */}
            <Box mb="$2">
                <SkeletonBox
                    height={20}
                    width={120}
                    borderRadius={4}
                    style={{ marginBottom: 8 }}
                />
                <VStack gap="$2">
                    {Array(5)
                        .fill(null)
                        .map((_, idx) => (
                            <SkeletonBox
                                key={idx}
                                height={16}
                                width={180}
                                borderRadius={4}
                            />
                        ))}
                </VStack>
            </Box>
            {/* Seções */}
            <VStack gap="$6">
                {Array(3)
                    .fill(null)
                    .map((_, idx) => (
                        <Box key={idx}>
                            <SkeletonBox
                                height={18}
                                width={160}
                                borderRadius={4}
                                style={{ marginBottom: 8 }}
                            />
                            <VStack gap="$2">
                                {Array(4)
                                    .fill(null)
                                    .map((_, j) => (
                                        <HStack
                                            key={j}
                                            alignItems="flex-start"
                                            gap="$2"
                                        >
                                            <SkeletonBox
                                                height={14}
                                                width={14}
                                                borderRadius={7}
                                            />
                                            <SkeletonBox
                                                height={14}
                                                width={220}
                                                borderRadius={4}
                                            />
                                        </HStack>
                                    ))}
                            </VStack>
                        </Box>
                    ))}
            </VStack>
        </VStack>
    );
};
