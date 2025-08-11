import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { useTranslation } from "react-i18next";

export default function ChangePasswordScreen() {
    const { t } = useTranslation();

    return (
        <BaseContainer>
            <HeaderContainer title={t("changePassword.title")} />
        </BaseContainer>
    );
}
