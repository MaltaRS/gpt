import { Box, HStack, Text, Pressable, Spinner } from "@/gluestackComponents";
import { GoBack } from "./utils/GoBack";

export const HeaderEdit = ({
    isLoading,
    title,
    showTitle = true,
    backButton,
    saveButton,
}: {
    isLoading: boolean;
    title: string;
    backButton?: {
        onPress: () => void;
    };
    saveButton?: {
        text: string;
        onPress: () => void;
    };
    showTitle?: boolean;
}) => (
    <Box bg="$white" px="$1" style={{ paddingVertical: 2 }}>
        <HStack justifyContent="space-between" alignItems="center">
            {backButton && <GoBack onPress={backButton?.onPress} />}
            {showTitle && (
                <Text
                    flex={1}
                    textAlign="center"
                    fontFamily="$Inter_500Medium"
                    size="md"
                    color="$gray800"
                    lineHeight={24}
                >
                    {title}
                </Text>
            )}
            {saveButton && (
                <Pressable onPress={saveButton.onPress} disabled={isLoading}>
                    <Text
                        color={isLoading ? "$gray400" : "$primaryDefault"}
                        size="sm"
                        fontFamily="$Inter_500Medium"
                    >
                        {isLoading ? (
                            <Spinner color="$primaryDefault" />
                        ) : (
                            saveButton.text
                        )}
                    </Text>
                </Pressable>
            )}
        </HStack>
    </Box>
);
