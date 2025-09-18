import React from "react";
import { useRouter } from "expo-router";
import { HStack, Button, ButtonText, ButtonIcon } from "@/gluestackComponents";

export interface PrimaryButtonProps {
  title: string;
  nav?: string;
  onPress?: () => void;
  variant?: "xs" | "sm" | "md" | "lg"; // use só estes tokens
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  isDisabled?: boolean;
  mt?: any; // ex: "$4"
}

const sizeByVariant: Record<
  NonNullable<PrimaryButtonProps["variant"]>,
  { width: number | string; height: number; textSize: "xs" | "sm" | "md" | "lg"; iconBox: number }
> = {
  xs: { width: 140, height: 32, textSize: "xs", iconBox: 14 },
  sm: { width: 200, height: 36, textSize: "sm", iconBox: 16 },
  md: { width: 280, height: 44, textSize: "md", iconBox: 20 },
  lg: { width: "100%", height: 48, textSize: "lg", iconBox: 24 },
};

export default function PrimaryButton({
  title,
  nav,
  onPress,
  variant = "lg",
  icon,
  iconPosition = "left",
  isDisabled = false,
}: PrimaryButtonProps) { 
  const router = useRouter();

  // fallback seguro para variantes inválidas (ex.: "leg")
  const cfg = (variant && sizeByVariant[variant]) || sizeByVariant.md;

  if (!sizeByVariant[variant as keyof typeof sizeByVariant]) {
    console.warn(`[PrimaryButton] variant inválido: "${variant}". Usando "md".`);
  }

  const handlePress =
    onPress ?? (nav ? () => router.push(nav) : undefined);

  return (
    <Button
      onPress={handlePress}
      isDisabled={isDisabled}
      w={cfg.width}
      h={cfg.height}
    >
      <HStack alignItems="center" justifyContent="center" gap="$2">
        {icon && iconPosition === "left" && (
          <ButtonIcon w={cfg.iconBox} h={cfg.iconBox}>
            {icon}
          </ButtonIcon>
        )}
        <ButtonText size={cfg.textSize}>{title}</ButtonText>
        {icon && iconPosition === "right" && (
          <ButtonIcon w={cfg.iconBox} h={cfg.iconBox}>
            {icon}
          </ButtonIcon>
        )}
      </HStack>
    </Button>
  );
}