import { Text, HStack } from "@/gluestackComponents";

export default function TitleInfo({ title }: { title: string }) {
    return (
        <HStack alignItems="center" space="sm">
            <Text
                size="lg"
                fontFamily="$Inter_600SemiBold"
                color="$gray800"
                lineHeight="$lg"
                letterSpacing={0.2}
            >
                {title}
            </Text>
        </HStack>
    );
}
