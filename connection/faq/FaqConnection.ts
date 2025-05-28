import api from "@/utils/api";

export interface IFaqSection {
    id: number;
    title: string;
    contents: string[];
}

export interface CreateFaqSectionDto {
    title: string;
    contents: string[];
}

export interface UpdateFaqSectionDto {
    title?: string;
    contents?: string[];
}

export const GetAllFaqSections = async (): Promise<IFaqSection[]> => {
    const { data } = await api.get<IFaqSection[]>("/faq");
    return data;
};

export const GetFaqSectionById = async (id: number): Promise<IFaqSection> => {
    const { data } = await api.get<IFaqSection>(`/faq/${id}`);
    return data;
};

export const CreateFaqSection = async (
    faqSection: CreateFaqSectionDto,
): Promise<IFaqSection> => {
    const { data } = await api.post<IFaqSection>("/faq", faqSection);
    return data;
};

export const UpdateFaqSection = async (
    id: number,
    faqSection: UpdateFaqSectionDto,
): Promise<IFaqSection> => {
    const { data } = await api.put<IFaqSection>(`/faq/${id}`, faqSection);
    return data;
};

export const DeleteFaqSection = async (id: number): Promise<void> => {
    await api.delete(`/faq/${id}`);
};
