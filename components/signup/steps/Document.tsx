import { memo } from "react";

import { VStack, Text } from "@/gluestackComponents";

import { useFormContext } from "react-hook-form";
import  {Caption, Heading, Label, Paragraph  } from "@/components/typography";

import { MaskedInput } from "@/components/ui/MaskedInput";
import { getDocumentMask, validateDocument } from "@/utils/documentValidation";

export const StepDocument = memo(() => {
    const {
        formState: { errors },
    } = useFormContext();

    return (
        <>
            <Heading size="2xl">Qual o seu CPF?</Heading>
            <Paragraph mb="$4">
                Precisamos do seu CPF para validação de identidade.
            </Paragraph>
            <VStack gap="$4">
                <MaskedInput
                    name="document"
                    placeholder="000.000.000-00"
                    mask={getDocumentMask("")}
                    keyboardType="numeric"
                />
                {errors.document?.message &&
                    typeof errors.document.message === "string" && (
                        <Text color="$negative" fontSize="$md" mt="-$2">
                            {errors.document.message}
                        </Text>
                    )}
            </VStack>
        </>
    );
});

StepDocument.displayName = "StepDocument";
