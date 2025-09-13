import React from "react";
import { Text as GText } from "@/gluestackComponents";

// Tamanhos canônicos
export type TSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

const sizeMap: Record<TSize, TSize> = {
    "2xs": "2xs",
    xs: "xs",
    sm: "sm",
    md: "md",
    lg: "lg",
    xl: "xl",
    "2xl": "2xl",
    "3xl": "3xl",
};

const lineHeightMap: Record<TSize, TSize> = {
    "2xs": "2xs",
    xs: "xs",
    sm: "sm",
    md: "md",
    lg: "lg",
    xl: "xl",
    "2xl": "2xl",
    "3xl": "3xl",
};

// Perfis semânticos (ajudam a escolher defaults)
export type TRole =
    | "heading"
    | "body"
    | "label"
    | "caption"
    | "button"
    | "title"
    | "paragraph"
    | "tag"
    | "tabText"
    | "description";

// Pesos simbólicos
export type TWeight = "regular" | "medium" | "light" | "semibold" | "bold";

const fontByWeight: Record<TWeight, string> = {
    light: "$Inter_300Light",
    regular: "$Inter_400Regular",
    medium: "$Inter_500Medium",
    semibold: "$Inter_600SemiBold",
    bold: "$Inter_700Bold",
};

// Cores padrão por role (ajuste conforme tokens existentes)
const defaultColorByRole: Partial<Record<TRole, string>> = {
    heading: "$gray900",
    body: "$gray800",
    paragraph: "$gray800",
    label: "$gray800",
    caption: "$gray500",
    button: "$gray900",
    title: "$gray900",
    tag: "$gray500",
    tabText: "$gray600",
    description: "$gray500",
};

export interface BaseTextProps
    extends Omit<
        React.ComponentProps<typeof GText>,
        "size" | "lineHeight" | "bold" | "fontFamily"
    > {
    size?: TSize;
    lineHeight?: TSize;
    weight?: TWeight;
    bold?: boolean; // atalho para weight bold
    role?: TRole;
    color?: string; // prefere tokens (ex.: $gray900)
}

export const Text: React.FC<BaseTextProps> = ({
    size = "md",
    lineHeight,
    weight = "regular",
    bold,
    role = "body",
    color,
    children,
    className,
    ...rest
}) => {
    // bold tem precedência sobre weight
    const resolvedWeight: TWeight = bold ? "bold" : weight;
    const fontFamily = fontByWeight[resolvedWeight];
    const finalSize = sizeMap[size];
    const finalLineHeight = lineHeight
        ? lineHeightMap[lineHeight]
        : lineHeightMap[finalSize];
    const finalColor = color || defaultColorByRole[role] || "$gray900";

    return (
        <GText
            fontSize={`$${finalSize}`}
            lineHeight={`$${finalLineHeight}`}
            fontFamily={fontFamily}
            color={finalColor}
            className={className}
            {...rest}
        >
            {children}
        </GText>
    );
};

export default Text;
