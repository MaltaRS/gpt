import api from "@/utils/api";

export interface Institution {
    id: string;
    name: string;
    email: string;
    city: string;
    state?: string;
    document: string;
    tags: string[];
    description: string;
    image: string;
    socialReason?: string;
    link?: string;
    ownerName?: string;
    ownerId?: number;
    patronId?: number;
}

export const getInstitutions = async (): Promise<Institution[]> => {
    const { data } = await api.get<Institution[]>("/donation-institution");

    console.log(data);
    return data;
};

export const getInstitutionById = async (id: string): Promise<Institution> => {
    const { data } = await api.get<Institution>(`/donation-institution/${id}`);
    return data;
};
