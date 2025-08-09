import { Text as RNText } from "react-native";
import { styled } from "@gluestack-style/react";

const StyledText = styled(
  RNText,
  {
    color: "$text700",
    fontWeight: "$normal",
    fontFamily: "$Inter_400Regular",
    fontStyle: "normal",
    letterSpacing: "$sm",

    variants: {
      isTruncated: {
        true: {
          props: {
            // @ts-ignore
            numberOfLines: 1,
            ellipsizeMode: "tail",
          },
        },
      },

      bold: {
        true: {
          fontWeight: "$bold",
        },
      },

      underline: {
        true: {
          textDecorationLine: "underline",
        },
      },

      strikeThrough: {
        true: {
          textDecorationLine: "line-through",
        },
      },

      italic: {
        true: {
          fontStyle: "italic",
        },
      },

      highlight: {
        true: {
          bg: "$yellow500",
        },
      },

      size: {
        "2xs": { fontSize: "$2xs" },
        xs: { fontSize: "$xs" },
        sm: { fontSize: "$sm" },
        md: { fontSize: "$md" },
        lg: { fontSize: "$lg" },
        xl: { fontSize: "$xl" },
        "2xl": { fontSize: "$2xl" },
        "3xl": { fontSize: "$3xl" },
        "4xl": { fontSize: "$4xl" },
        "5xl": { fontSize: "$5xl" },
        "6xl": { fontSize: "$6xl" },
      },

      sub: {
        true: {
          fontSize: "$xs",
        },
      },

      // ➕ Novo: Alinhamento de texto
      textAlign: {
        left: { textAlign: "left" },
        center: { textAlign: "center" },
        right: { textAlign: "right" },
        justify: { textAlign: "justify" },
      },

      // ➕ Novo: Altura da linha
      lineHeight: {
        sm: { lineHeight: "$sm" },
        md: { lineHeight: "$md" },
        lg: { lineHeight: "$lg" },
        xl: { lineHeight: "$xl" },
        "2xl": { lineHeight: "$2xl" },
        "3xl": { lineHeight: "$3xl" },
        "4xl": { lineHeight: "$4xl" },
      },
    },

    defaultProps: {
      size: "md",
      textAlign: "left",
    },
  },
  {},
);

export const Text = StyledText;
