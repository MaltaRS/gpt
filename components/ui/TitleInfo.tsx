import { HStack } from "@/gluestackComponents";
import  {Text, Title} from "@/components/typography";

export default function TitleInfo({ title }: { title: string }) {
    return (
        <HStack alignItems="center" space="sm">
            <Title size="lg"

            >
                {title}
            </Title>
        </HStack>
    );
}
