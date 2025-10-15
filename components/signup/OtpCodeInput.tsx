import React, { useRef } from "react";
import { View, TextInput, StyleSheet, Platform } from "react-native";
import * as Clipboard from "expo-clipboard";
import { useToken } from "@/gluestackComponents";

type OTPInputProps = {
  code: string;                    // string com N chars (ex.: "12A3")
  setCode: (code: string) => void; // setter do estado externo
  numDigits?: number;              // padrão 6
  disabled?: boolean;
  keyboard?: "number-pad" | "default"; // opcional
};

const OTPInput = ({
  code,
  setCode,
  numDigits = 6,
  disabled = false,
  keyboard = "number-pad",
}: OTPInputProps) => {
  const inputsRef = useRef<(TextInput | null)[]>([]);

  const [border200, gray, green, yellow, textColor, primary] = useToken(
    "colors",
    ["#c3c3c3", "gray", "green", "yellow", "gray", "primaryDefault"]
  );

  const handleChange = async (text: string, index: number) => {
    if (disabled) return;

    if (text.length > 1) {
      const clip = await Clipboard.getStringAsync();
      const pasted = (clip || text).replace(/\s+/g, "").toUpperCase();
      const normalized = pasted.slice(0, numDigits);

      const filled = normalized.padEnd(numDigits, " ");
      setCode(normalized);

      inputsRef.current.forEach((input, i) => {
        input?.setNativeProps({ text: filled[i] && filled[i] !== " " ? filled[i] : "" });
      });

      const nextIndex = Math.min(normalized.length, numDigits - 1);
      inputsRef.current[nextIndex]?.focus();
      return;
    }

    const chars = code.split("");
    chars[index] = (text[0] || "").toUpperCase();
    const newCode = chars.join("");
    setCode(newCode);

    if (text && index < numDigits - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (disabled) return;

    if (e.nativeEvent.key === "Backspace") {
      if (!code[index] && index > 0) {
        inputsRef.current[index - 1]?.focus();
      }
    }
  };

  const handleFocus = async (index: number) => {
    if (Platform.OS === "ios") {
      setTimeout(() => inputsRef.current[index]?.setNativeProps({ selection: { start: 0, end: 1 } }), 0);
    }
  };

  return (
    <View style={[styles.container]}>
      {Array.from({ length: numDigits }).map((_, index) => {
        const isDisabled = disabled;
        return (
          <TextInput 
            key={`otp-${index}`}
            ref={(el) => (inputsRef.current[index] = el)}
            style={[
              styles.input,
              {
                borderColor: gray,
                color: textColor,
                backgroundColor: isDisabled ? undefined : undefined,
              },
              isDisabled && {
                borderColor: border200,
              },
            ]}
            value={code[index] || ""}
            onChangeText={(t) => handleChange(t, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => handleFocus(index)}
            editable={!isDisabled}
            selectTextOnFocus={!isDisabled}
            maxLength={1}
            textAlign="center"
            autoCapitalize="characters"
            keyboardType={keyboard}
            importantForAutofill="yes"
            selectionColor={primary}
            autoCorrect={false}
            autoComplete="one-time-code"
            accessibilityLabel={`Dígito ${index + 1} do código`}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  input: {
    width: 44,
    height: 54,
    borderWidth: 1,
    borderRadius: 12,
    marginHorizontal: 4,
    fontSize: 20,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
});

export default OTPInput;
