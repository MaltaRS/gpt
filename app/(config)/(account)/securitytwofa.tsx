import { BaseContainer } from "@/components/ui/BaseContainer";
import HeaderContainer from "@/components/ui/HeaderContainer";
import { useTranslation } from "react-i18next";
import { useToken } from "@gluestack-style/react";

export default function ConfigSecurity2fa() {
    const { t } = useTranslation();

    return (
        <BaseContainer>
            <HeaderContainer title={t("security2fa.activate2fa")} />
        </BaseContainer>
    );
}