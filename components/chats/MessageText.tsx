import { Box } from "@/gluestackComponents";
import { Paragraph } from "@/components/typography";

type MessageTextProps = {
    content: string;
    rightSpace?: number;
    parseContent?: boolean;
    preview?: boolean;
    previewRead?: boolean;
};

export const MessageText = ({
    content,
    rightSpace,
    parseContent = true,
    preview = false,
    previewRead = false,
}: MessageTextProps) => {
    const parseMessageContent = (text: string) => {
        const regex = /\*(.*?)\*/g; // Captura texto entre *
        const parts = [];
        let lastIndex = 0;

        text.replace(regex, (match, group, index) => {
            if (lastIndex !== index) {
                parts.push({
                    text: text.substring(lastIndex, index),
                    bold: false,
                });
            }
            parts.push({ text: group, bold: true });
            lastIndex = index + match.length;
            return match;
        });

        if (lastIndex < text.length) {
            parts.push({ text: text.substring(lastIndex), bold: false });
        }

        return parts;
    };

    const previewLenght = previewRead ? 23 : 30;

    let sanitizedContent = !preview
        ? content
        : content.substring(0, previewLenght).replace(/[\r\n]+/g, " ");

    if (preview && content.length > previewLenght) {
        sanitizedContent += "...";
    }

    const parsedContent = parseContent
        ? parseMessageContent(sanitizedContent)
        : [{ text: sanitizedContent, bold: false }];

    return (
        <Paragraph
            size={preview ? "sm" : "md"}
            color={preview ? "$textSecondary" : "$textPrimary"}
            fontFamily="$Inter_400Regular"
            numberOfLines={preview ? 1 : 0}
            alignItems="center"
        >
            {Array.isArray(parsedContent) &&
                parsedContent.map((part, index) => (
                    <Paragraph
                        key={index}
                        size={preview ? "sm" : "md"}
                        color={preview ? "$textSecondary" : "$textPrimary"}
                        weight={part.bold ? "medium" : "regular"}
                    >
                        {part.text}
                    </Paragraph>
                ))}
            {rightSpace && (
                <Box width={rightSpace} height={17} marginBottom="-$2" />
            )}
        </Paragraph>
    );
};
