import { useTranslation } from "react-i18next";
import React from "react"; // Importe o React para usar JSX
import BrasilLogo from "@/assets/icons/brasil.svg";
import EuaLogo from "@/assets/icons/eua.svg";
import FrancaLogo from "@/assets/icons/franca.svg";
import SpanhaLogo from "@/assets/icons/spanha.svg";
import ItaliaLogo from "@/assets/icons/italia.svg";
import MexicoLogo from "@/assets/icons/mexico.svg";
import PortugalLogo from "@/assets/icons/portugal.svg";

// (Opcional, mas recomendado) Defina uma interface para o objeto de país
export interface Country {
    label: string;
    value: string;
    flagComponent: React.ReactNode;
}

// Atualize o array 'countries' para incluir o componente da bandeira
export const countries: Country[] = [
    {
        label: "Brasil",
        value: "BR",
        flagComponent: <BrasilLogo width={28} height={28} />,
    },
    {
        label: "Espanha",
        value: "ES",
        flagComponent: <SpanhaLogo width={28} height={28} />,
    },
    {
        label: "Estados Unidos",
        value: "US",
        flagComponent: <EuaLogo width={28} height={28} />,
    },
    {
        label: "França",
        value: "FR",
        flagComponent: <FrancaLogo width={28} height={28} />,
    },
    {
        label: "Italia",
        value: "IT",
        flagComponent: <ItaliaLogo width={28} height={28} />,
    },
    {
        label: "México",
        value: "MX",
        flagComponent: <MexicoLogo width={28} height={28} />,
    },
    {
        label: "Portugal",
        value: "PT",
        flagComponent: <PortugalLogo width={28} height={28} />,
    },
];

export const ages = [
    { label: "16-24", value: "18-24" },
    { label: "25-34", value: "25-34" },
    { label: "35-44", value: "35-44" },
    { label: "45-54", value: "45-54" },
    { label: "55+", value: "55+" },
];

export const genders = [
    { label: "Masculino", value: "MALE" },
    { label: "Feminino", value: "FEMALE" },
    { label: "Trans Masculino", value: "TRANS_MALE" },
    { label: " Trans Feminino", value: "TRANS_FEMALE" },
    { label: "Não Binário", value: "NON_BINARY" },
];
