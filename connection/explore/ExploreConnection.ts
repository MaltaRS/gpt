import api from "@/utils/api";

export interface ExploreUser {
    id: number;
    uuid: string;
    name: string;
    username: string;
    averageRating: number;
    ratingCount: number;
    icon?: string;
    tags?: string[];
    price?: string;
    isChecked?: boolean;
    isFavorited?: boolean;
    createdAt?: string;
    verifiedAt?: string;
    gender: "MALE" | "FEMALE";
}

export interface FavoriteUser {
    id: number;
    uuid: string;
    name: string;
    username: string;
    averageRating: number;
    ratingCount: number;
    email: string;
    icon: string | null;
    gender: "MALE" | "FEMALE";
    isChecked?: boolean;
    tags?: string[];
    price?: string;
    isFavorited?: boolean;
    createdAt?: string;
    verifiedAt?: string;
}

export interface RankingUser {
    position: number;
    value: number;
    user: {
        id: number;
        uuid: string;
        name: string;
        username: string;
        icon: string | null;
        verifiedAt: Date | null;
    };
}

export interface RankingResponse {
    success: boolean;
    data: {
        criteria: string;
        rankings: RankingUser[];
        hasMore: boolean;
    };
}

export interface PopularUsersResponse {
    popularUsers: ExploreUser[];
    total: number;
    nextPage: number | null;
}

export interface RecentUsersResponse {
    recentUsers: ExploreUser[];
    total: number;
    nextPage: number | null;
}

export interface TrendingUsersResponse {
    trendingUsers: ExploreUser[];
    total: number;
    nextPage: number | null;
}

export interface FavoriteUsersResponse {
    favoriteUsers: FavoriteUser[];
    total: number;
    nextPage: number | null;
}

export const GetFavorites = async ({
    pageParam,
}: {
    pageParam?: number;
}): Promise<FavoriteUsersResponse> => {
    const { data } = await api.get<FavoriteUsersResponse>("/user/favorites", {
        params: { offset: pageParam },
    });

    return data;
};

export const GetRankingTop10 = async (): Promise<RankingUser[]> => {
    const { data } = await api.get<RankingResponse>("/rankings", {
        params: { limit: 10, offset: 0 },
    });

    return data.data.rankings;
};

export const GetMostPopular = async ({
    pageParam,
    filters,
}: {
    pageParam?: number;
    filters?: {
        country?: string;
        category?: string;
        subcategory?: string;
        age?: string;
        gender?: string;
    };
}): Promise<PopularUsersResponse> => {
    const { data } = await api.get<PopularUsersResponse>("/user/popular", {
        params: {
            offset: pageParam,
            ...filters,
        },
    });

    return data;
};

export const GetRecentUsers = async ({
    pageParam,
}: {
    pageParam?: number;
}): Promise<RecentUsersResponse> => {
    const { data } = await api.get<RecentUsersResponse>("/user/recent", {
        params: { offset: pageParam },
    });

    return data;
};

export interface SearchUsersResponse {
    users: ExploreUser[];
    total: number;
    nextPage: number | null;
}

export const SearchUsers = async ({
    query,
    pageParam,
}: {
    query: string;
    pageParam?: number;
}): Promise<SearchUsersResponse> => {
    if (!query || query.trim() === "") {
        return { users: [], total: 0, nextPage: null };
    }
    const { data } = await api.get<SearchUsersResponse>(
        `/user/search/${query}`,
        {
            params: {
                offset: pageParam,
            },
        },
    );
    return data;
};

export const GetTrendingUsers = async ({
    pageParam,
}: {
    pageParam?: number;
}): Promise<TrendingUsersResponse> => {
    const { data } = await api.get<TrendingUsersResponse>("/user/trending", {
        params: { offset: pageParam },
    });
    return data;
};
