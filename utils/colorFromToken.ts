import { Colors } from "@/constants/Colors";

export function colorFromToken(token: string) {
  const key = token.replace(/^\$/, "");
  return (Colors?.[key] ?? token) as string;
}
