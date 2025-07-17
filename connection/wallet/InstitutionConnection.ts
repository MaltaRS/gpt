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

export interface Tabs {
    name: string;
    filterName: string;
}

export interface InstitutionSearchParams {
    offset?: number;
    limit?: number;
    search?: string;
    tags?: string[];
    city?: string;
    state?: string;
}

export interface InstitutionSearchResponse {
    data: Institution[];
    pagination: {
        total: number;
        offset: number;
        limit: number;
        hasMore: boolean;
    };
}

export const getInstitutions = async (
    params: InstitutionSearchParams = {},
): Promise<InstitutionSearchResponse> => {
    const searchParams = new URLSearchParams();

    if (params.offset !== undefined) {
        searchParams.append("offset", params.offset.toString());
    }
    if (params.limit !== undefined) {
        searchParams.append("limit", params.limit.toString());
    }
    if (params.search) {
        searchParams.append("search", params.search);
    }
    if (params.tags && params.tags.length > 0) {
        params.tags.forEach((tag) => searchParams.append("tags", tag));
    }
    if (params.city) {
        searchParams.append("city", params.city);
    }
    if (params.state) {
        searchParams.append("state", params.state);
    }

    const queryString = searchParams.toString();
    const url = queryString
        ? `/donation-institution?${queryString}`
        : "/donation-institution";

    const { data } = await api.get<InstitutionSearchResponse>(url);

    return data;
};

// Alias for backwards compatibility and clearer naming
export const searchInstitutions = getInstitutions;

export const getInstitutionById = async (id: string): Promise<Institution> => {
    const { data } = await api.get<Institution>(`/donation-institution/${id}`);
    return data;
};

export const getTabs = async (): Promise<Tabs[]> => {
    const { data } = await api.get<Tabs[]>("/donation-institution/tabs");
    return data;
};
