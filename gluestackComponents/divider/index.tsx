import { createDivider } from "@gluestack-ui/divider";
import { styled } from "@gluestack-style/react";
import { View } from "react-native";
import { Colors } from "@/constants/Colors";

const StyledRoot = styled(
  View,
  {
    bg: "$border200",
    variants: {
      orientation: {
        vertical: {
          width: "$px",
          height: "$full",
        },
        horizontal: {
          height: "$px",
          width: "$full",
        },
      },
    },
    defaultProps: {
      orientation: "horizontal",
    },
  },
  {},
);
export const Divider = createDivider({
  Root: StyledRoot,
});
