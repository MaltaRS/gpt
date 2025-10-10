import {Text, useToken} from "@/gluestackComponents";

export default function SubtitleHeaderContainer(title) {

  return (
    <Text 
        style={{fontSize: 15, marginTop: 20, color: '$gray800'}}  >
        {title.nametitle}
      </Text>
  );
}