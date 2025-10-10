import {Text, useToken} from "@/gluestackComponents";

export default function TitleContainer(title) {

  return (
      <Text  mt="24" mb="16" fontSize={19} fontFamily="$medium"  color="$trueGray900" lineHeight={24}>{title.name}</Text>
      
 
  );
}