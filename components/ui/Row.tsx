import { View } from "react-native";

import { useToken } from "@/gluestackComponents";

export default function Row() {
  return (
    <View 
     style={{ 
        marginTop: 20, 
        width: '100%', 
        height: 2, 
        backgroundColor: '#1111', 
        borderRadius: 10}} >
    </View>
  );
}
