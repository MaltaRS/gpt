import { TouchableOpacity } from "react-native";
import { Controller, useFormContext } from "react-hook-form";
import { Input, InputField, InputSlot, Text } from "@/gluestackComponents";

interface MoneyInputProps {
  name: string;
  onMaxPress?: () => void;
  placeholder?: string;
}

export function MoneyInput({ name, onMaxPress, placeholder = "0,00" }: MoneyInputProps) {
  const { control, setValue, formState: { errors } } = useFormContext();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value } }) => (
        <Input
          variant="outline"
          isInvalid={!!errors?.[name]}
          // sem estilos manuais para herdar o mesmo visual do input da tela de login
        >
          <InputField
            placeholder={placeholder}
            value={value ?? ""}
            keyboardType="numeric"
            maxLength={12}
            onChangeText={(t) => {
              const numbers = t.replace(/\D/g, "");
              const amount = Number(numbers) / 100;
              const formatted = amount.toFixed(2).replace(".", ",");
              setValue(name, formatted, {
                shouldDirty: true,
                shouldTouch: true,
                shouldValidate: false,
              });
            }}
            // mantém o comportamento igual ao login (sem autoCapitalize)
            autoCapitalize="none"
          />

          {onMaxPress && (
            <InputSlot mr="$3">
              <TouchableOpacity onPress={onMaxPress}>
                <Text size="sm" color="$primaryDefault">máx</Text>
              </TouchableOpacity>
            </InputSlot>
          )}
        </Input>
      )}
    />
  );
}