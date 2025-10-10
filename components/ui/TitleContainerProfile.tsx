import {Text, useToken} from "@/gluestackComponents";

export default function TitleContainerProfile(title) {
    return (
        <Text
            fontSize={16}
            fontFamily="$medium"
            color="$trueGray900"
            lineHeight={20}
        >
            {title.name}
        </Text>
    );
}
