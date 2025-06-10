import { Menu, Pressable, Text } from "@/gluestackComponents";

import { Colors } from "@/constants/Colors";

import { MoreVertical } from "lucide-react-native";

import AddCard from "@/assets/icons/appIcons/newCard.svg";
import Report from "@/assets/icons/appIcons/report.svg";

import { Octicons } from "@expo/vector-icons";

import { useBlockedUsers } from "@/hooks/useBlockedUsers";

type ProfileMenuProps = {
    userId: string;
    isBlocked?: boolean;
    onBlock: () => void;
    onPayments: () => void;
    onReport: () => void;
};

export const ProfileMenu = ({
    userId,
    isBlocked: initialIsBlocked,
    onBlock,
    onPayments,
    onReport,
}: ProfileMenuProps) => {
    const { data: blockedUsers = [] } = useBlockedUsers();

    const isBlocked =
        blockedUsers.some((user) => user.id === userId) || initialIsBlocked;

    return (
        <Menu
            placement="bottom right"
            bgColor="$white"
            rounded={12}
            py="$0"
            trigger={({ ...triggerProps }) => {
                return (
                    <Pressable 
                        p="$2"
                        borderRadius= "full"
                        alignItems='center'
                        justifyContent='center'
                        backgroundColor = {Colors.gray100}
                        rounded={18}
                        {...triggerProps}
                    >
                        <MoreVertical size={18} color={Colors.gray800} />
                    </Pressable>
                );
            }}
        >
            <Menu.Item
                onPress={onPayments}
                justifyContent="flex-start"
                alignItems="center"
                py="$3"
                pl="$4"
                textValue="Pagamentos"
            >
                <AddCard width={16} height={16} />
                <Text ml="$3" fontSize={14} color="$black" fontWeight="$medium">
                    Pagamentos
                </Text>
            </Menu.Item>
            <Menu.Item
                onPress={onReport}
                justifyContent="flex-start"
                alignItems="center"
                py="$3"
                pl="$4"
                textValue="Denunciar"
            >
                <Report width={17} height={17} />
                <Text
                    ml="$3"
                    fontSize={14}
                    color="$negative"
                    fontWeight="$medium"
                >
                    Denunciar
                </Text>
            </Menu.Item>
            <Menu.Item
                onPress={onBlock}
                alignItems="center"
                py="$3"
                pl="$4"
                textValue={isBlocked ? "Desbloquear" : "Bloquear"}
            >
                <Octicons
                    name="circle-slash"
                    size={14}
                    color={isBlocked ? "#00a8FF" : "#D32F2F"}
                />
                <Text
                    ml="$4"
                    color={isBlocked ? "#00a8FF" : "$negative"}
                    fontWeight="$medium"
                    fontSize={14}
                >
                    {isBlocked ? "Desbloquear" : "Bloquear"}
                </Text>
            </Menu.Item>
        </Menu>
    );
};
