import React from "react";
import { Text, type BaseTextProps } from "./Text";

export interface TabTextProps extends Omit<BaseTextProps, "role" | "weight" | "size"> {}

export const TabText: React.FC<TabTextProps> = ({ children, ...rest }) => (
  <Text
    role="tabText" 
    size="sm"     
    numberOfLines={1}
    {...rest}
  >
    {children}
  </Text>
);

export default TabText;
