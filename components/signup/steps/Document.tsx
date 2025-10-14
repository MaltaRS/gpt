import { memo } from "react";

import { VStack, Text, useToken } from "@/gluestackComponents";

import { useFormContext } from "react-hook-form";
import { Heading, Paragraph, Title } from "@/components/typography";

import { MaskedInput } from "@/components/ui/MaskedInput";
import {
    getDocumentMask,
    getDocumentPlaceholder,
} from "@/utils/documentValidation";

export const StepDocument = memo(() => {
      const [textPrimary] = useToken("colors", ["textPrimary"]);

    const {
        formState: { errors },
        watch,
    } = useFormContext();

    const document = watch("document") ?? "";

    return (
        <>
            <Title level={1}>Qual o seu CPF?</Title>
            <Paragraph mb="$4">
                Precisamos do seu CPF para validação de identidade.
            </Paragraph>
            <VStack gap="$4">
                <MaskedInput
                 
                placeholderTextColor="#aaa"   

                    name="document"
                    placeholder={getDocumentPlaceholder(document)}
                    mask={getDocumentMask(document)}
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
