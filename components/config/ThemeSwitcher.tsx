import React from "react";
import { View, Pressable, Text } from "react-native";
import { useAppColorMode } from "@/src/theme/ColorModeProvider";
import { useToken } from "@gluestack-style/react";

type OptVal = "light" | "dark" | "system";

const Chip = ({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) => {
  const borderActive = useToken("colors", "primaryDefault");
  const borderIdle = useToken("colors", "border200");
  const textActive = useToken("colors", "gray700");
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: active ? borderActive : borderIdle,
      }}
    >
      <Text style={{ color: textActive }}>{label}</Text>
    </Pressable>
  );
};

export default function ThemeSwitcher() {
  const { preference, setPreference, effectiveMode } = useAppColorMode();

  const makeOpt = (v: OptVal, label: string) => (
    <Chip
      key={v}
      active={preference === v}
      label={label}
      onPress={() => setPreference(v)}
    />
  );

  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {makeOpt("light", "Claro")}
        {makeOpt("dark", "Escuro")}
        {makeOpt("system", "Sistema")}
      </View>
      <Text style={{ marginTop: 6 }}>Modo efetivo: {effectiveMode}</Text>
    </View>
  );
}
