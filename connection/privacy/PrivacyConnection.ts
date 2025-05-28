import api from "@/utils/api";

export interface IPrivacySection {
    id: number;
    title: string;
    contents: string[];
}

export interface IPrivacySectionWithMatches extends IPrivacySection {
    matchingContents?: string[];
}

export const GetAllPrivacySections = async (): Promise<IPrivacySection[]> => {
    const { data } = await api.get<IPrivacySection[]>("/privacy");
    return data;
};

export const GetPrivacySectionById = async (
    id: number,
): Promise<IPrivacySection> => {
    const { data } = await api.get<IPrivacySection>(`/privacy/${id}`);
    return data;
};

export const SearchPrivacySections = async (
    query: string,
): Promise<IPrivacySection[]> => {
    if (!query || query.trim() === "") return [];
    const { data } = await api.get<IPrivacySection[]>("/privacy/search", {
        params: { q: query },
    });
    return data;
};

export const SearchPrivacyContents = async (
    query: string,
): Promise<IPrivacySectionWithMatches[]> => {
    if (!query || query.trim() === "") return [];
    const { data } = await api.get<IPrivacySectionWithMatches[]>(
        "/privacy/search-contents",
        {
            params: { q: query },
        },
    );
    return data;
};
