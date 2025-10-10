import { HStack, View } from "@/gluestackComponents";
import LogoDimber from "@/assets/icons/LogoDimber.svg";
import IconLogoDimber from "@/assets/icons/IconLogoDimber.svg";
import { useToken } from "@/gluestackComponents";
const colorVar = useToken("colors", "primaryDefault"); // ou outro token apropriado

type AppLogoProps = {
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
  return (
    <HStack alignItems={alignBottom ? "flex-end" : "center"} gap={gap}>
      <View style={{ marginBottom: alignBottom ? -1 : 0 }}>
        <IconLogoDimber
          width={iconWidth}
          height={iconHeight}
          fill="$primaryDefault" // Token para cor primária
          color={color} // compatibilidade extra
        />
      </View>
      <LogoDimber
        width={wordmarkWidth}
        height={wordmarkHeight}
        fill="$primaryDefault" // Token para cor primária
      />
    </HStack>
  );
};
