import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface TagProps extends Omit<BaseTextProps, "role"> {}


export const Tag: React.FC<TagProps> = ({ children, ...rest }) => (
  <Text  role="tag" size="2xs" weight="medium"  letterSpacing={0} {...rest}>
    {children}
  </Text>
);

export default Tag ;
