import {Input, useToken} from "@/gluestackComponents";

import MaskInput from "react-native-mask-input";
import { Controller, useFormContext } from "react-hook-form";

interface MaskedInputProps {
    name: string;
    placeholder: string;
    mask: (string | RegExp)[];
    keyboardType?: "default" | "numeric";
    rightElement?: React.ReactNode;
}

export function MaskedInput({
    name,
    placeholder,
    mask,
    rightElement = null,
    keyboardType = "default",
}: MaskedInputProps) {
    const { control } = useFormContext();

    return (
        <Controller
            control={control}
            name={name}
            render={({ field: { onChange, value } }) => (
                <Input variant="underlined" size="lg">
                    <MaskInput
                        value={value ?? ""}
                        onChangeText={(text, rawText) => onChange(text)}
                        mask={mask}
                        placeholder={placeholder}
                        placeholderTextColor="$gray400"
                        keyboardType={keyboardType}
                        style={{
                            fontSize: 16,
                            color: "$gray900",
                            flex: 1,
                            paddingVertical: 12,
                            paddingHorizontal: 0,
                        }}
                    />
                    {rightElement}
                </Input>
            )}
        />
    );
}
