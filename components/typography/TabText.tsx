import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface TabTextProps extends Omit<BaseTextProps, "role"> {}


export const TabText: React.FC<TabTextProps> = ({ children, ...rest }) => (
  <Text  role="tabText" size="2xs" weight="semibold"  numberOfLines={1} {...rest}>
    {children}
  </Text>
);

export default TabText ;
