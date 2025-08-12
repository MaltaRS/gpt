import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface TagProps extends Omit<BaseTextProps, "role"> {}


export const Tag: React.FC<TagProps> = ({ children, ...rest }) => (
  <Text  role="tag" size="xs" weight="medium"  numberOfLines={1} {...rest}>
    {children}
  </Text>
);

export default Tag ;
