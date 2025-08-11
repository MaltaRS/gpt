// components/typography/TagText.tsx
import React from "react";
import { Caption, type CaptionProps } from "@/components/typography";

export const TagText: React.FC<CaptionProps> = ({ children, ...rest }) => (
  <Caption size="xs" weight="medium" color="$gray500" numberOfLines={1} {...rest}>
    {children}
  </Caption>
);

export default TagText ;
