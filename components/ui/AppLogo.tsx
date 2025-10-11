import { useMemo } from "react";
import { HStack, View } from "@/gluestackComponents";
import LogoDimber from "@/assets/icons/LogoDimber.svg";
import IconLogoDimber from "@/assets/icons/IconLogoDimber.svg";
import { useToken } from "@gluestack-style/react";

type AppLogoProps = {
  /** Token (ex.: "primaryDefault" ou "$primaryDefault") ou HEX (ex.: "#00A8FF") */
  color?: string;
  iconWidth?: number;
  iconHeight?: number;
  wordmarkWidth?: number;
  wordmarkHeight?: number;
  gap?: number | string;
  alignBottom?: boolean;
};

export const AppLogo = ({
  color = "primaryDefault",
  iconWidth = 36,
  iconHeight = 25,
  wordmarkWidth = 117,
  wordmarkHeight = 28,
  gap = 6,
  alignBottom = true,
}: AppLogoProps) => {
  // Normaliza token: "$primaryDefault" -> "primaryDefault"
  const tokenName = useMemo(
    () =>
      typeof color === "string" && !color.startsWith("#")
        ? color.replace(/^\$/, "")
        : null,
    [color]
  );

  // Resolve token para HEX (se for hex já passado, só usa)
  const [tokenHex] = useToken("colors", [tokenName ?? "primaryDefault"]);
  const resolvedColor =
    typeof color === "string" && color.startsWith("#") ? color : tokenHex;

  return (
    <HStack alignItems={alignBottom ? "flex-end" : "center"} gap={gap}>
      <View style={{ marginBottom: alignBottom ? -1 : 0 }}>
        <IconLogoDimber
          width={iconWidth}
          height={iconHeight}
          fill={resolvedColor}
          color={resolvedColor}
        />
      </View>
      <LogoDimber
        width={wordmarkWidth}
        height={wordmarkHeight}
        fill={resolvedColor}
        color={resolvedColor}
      />
    </HStack>
  );
};
