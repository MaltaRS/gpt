import React, { useCallback, useEffect, useRef, useState, forwardRef } from "react";
import type { ComponentProps } from "react";
import {
  Input,
  InputField,
  InputSlot,
  InputIcon,
  Icon,
  useToken,           
} from "@/gluestackComponents";
import { Search as SearchIcon, X as ClearIcon } from "lucide-react-native";

type InputRootProps = ComponentProps<typeof Input>;
type InputFieldProps = ComponentProps<typeof InputField>;

export interface SearchInputProps
  extends Omit<InputRootProps, "children">,
    Pick<
      InputFieldProps,
      | "autoFocus"
      | "editable"
      | "keyboardType"
      | "maxLength"
      | "textContentType"
      | "autoCapitalize"
      | "autoCorrect"
      | "returnKeyType"
      | "onSubmitEditing"
      | "onFocus"
      | "onBlur"
    > {
  value?: string;
  defaultValue?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;

  /** cor do ícone (token ou hex) */
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  iconColor?: string;
  inputSize?: InputFieldProps["size"]; // "sm" | "md" | ...

  /** DEBOUNCE do onChangeText do componente */
  debounceMs?: number;          // 250 por padrão
  clearable?: boolean;
  clearIcon?: React.ComponentType<{ size?: number; color?: string }>;
  clearIconColor?: string;      // por padrão usa iconColor
  clearSlotBg?: string;         // ex.: "$background100"

  placeholderTextColor?: string; // token "$..." ou hex
}

export const SearchInput = forwardRef<any, SearchInputProps>(function SearchInput(
  {
    value,
    defaultValue,
    onChangeText,
    placeholder = "Search...",
    placeholderTextColor = "$textSecondary", // OK: default como token
    icon: LeftIcon = SearchIcon,
    iconColor = "$textSecondary",
    inputSize = "md",               
    variant = "rounded",
    borderWidth = 0,
    alignItems = "center",

    debounceMs = 250,
    clearable = true,
    clearIcon: RightIcon = ClearIcon,
    clearIconColor,
    clearSlotBg = "transparent",

    ...rootProps
  },
  ref
) {
  const isControlled = value !== undefined;
  const [inner, setInner] = useState<string>(defaultValue ?? "");

  useEffect(() => {
    if (isControlled) setInner(value ?? "");
  }, [isControlled, value]);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const emitChange = useCallback(
    (text: string, immediate = false) => {
      if (!onChangeText) return;
      if (immediate || debounceMs <= 0) {
        onChangeText(text);
        return;
      }
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => onChangeText(text), debounceMs);
    },
    [onChangeText, debounceMs]
  );

  const handleChange = useCallback(
    (text: string) => {
      if (!isControlled) setInner(text);
      emitChange(text);
    },
    [isControlled, emitChange]
  );

  const handleClear = useCallback(() => {
    if (!isControlled) setInner("");
    emitChange("", true); // limpar sem debounce
  }, [isControlled, emitChange]);

  const fieldValue = isControlled ? (value as string) : inner;
  const hasText = (fieldValue?.trim()?.length ?? 0) > 0;

  const placeholderHex =
    placeholderTextColor?.startsWith?.("$")
      ? useToken("colors", placeholderTextColor.slice(1))
      : placeholderTextColor;

  return (
    <Input
      variant={variant}
      borderWidth={borderWidth}
      alignItems={alignItems}
      mt="$2"
      mb="$2"
      {...rootProps}
    >
      <InputSlot>
        <InputIcon ml="$4">
          <Icon as={LeftIcon} size="md" color={iconColor} />
        </InputIcon>
      </InputSlot>

      <InputField
        ref={ref}
        size={inputSize}
        placeholder={placeholder}
        placeholderTextColor={placeholderHex}  
        value={fieldValue}
        onChangeText={handleChange}
      />

      {clearable && hasText && (
        <InputSlot
          bgColor={clearSlotBg}
          pr="$5"
          onPress={handleClear}
          accessibilityRole="button"
          accessibilityLabel="Limpar busca"
          hitSlop={8 as any}
        >
          <InputIcon>
            <Icon as={RightIcon} size="md" color={clearIconColor ?? iconColor} />
          </InputIcon>
        </InputSlot>
      )}
    </Input>
  );
});

export default SearchInput;
