import api from "@/utils/api";

export interface IHelpScreen {
    id: number;
    click: number;
    title: string;
    body: string;
    category: string;
    image?: string;
}

export interface CreateHelpScreenDto {
    click: number;
    title: string;
    body: string;
    category: string;
    image?: string;
}

export interface UpdateHelpScreenDto {
    click?: number;
    title?: string;
    body?: string;
    category?: string;
    image?: string;
}

export const GetAllHelpScreens = async (): Promise<IHelpScreen[]> => {
    const { data } = await api.get<IHelpScreen[]>("/help");
    return data;
};

export const GetHelpScreenById = async (id: number): Promise<IHelpScreen> => {
    const { data } = await api.get<IHelpScreen>(`/help/${id}`);
    return data;
};

export const GetHelpScreensByCategory = async (
    category: string,
): Promise<IHelpScreen[]> => {
    const { data } = await api.get<IHelpScreen[]>(`/help/category/${category}`);
    return data;
};

export const SearchHelpScreens = async (
    query: string,
): Promise<IHelpScreen[]> => {
    if (!query || query.trim() === "") return [];
    const { data } = await api.get<IHelpScreen[]>("/help/search", {
        params: { q: query },
    });
    return data;
};

export const GetHelpCategories = async (): Promise<string[]> => {
    const { data } = await api.get<string[]>("/help/categories");
    return data;
};

export const CreateHelpScreen = async (
    helpScreen: CreateHelpScreenDto,
): Promise<IHelpScreen> => {
    const { data } = await api.post<IHelpScreen>("/help", helpScreen);
    return data;
};

export const UpdateHelpScreen = async (
    id: number,
    helpScreen: UpdateHelpScreenDto,
): Promise<IHelpScreen> => {
    const { data } = await api.put<IHelpScreen>(`/help/${id}`, helpScreen);
    return data;
};

export const IncrementHelpScreenClick = async (
    id: number,
): Promise<IHelpScreen> => {
    const { data } = await api.put<IHelpScreen>(`/help/${id}/click`);
    return data;
};

export const DeleteHelpScreen = async (id: number): Promise<void> => {
    await api.delete(`/help/${id}`);
};
