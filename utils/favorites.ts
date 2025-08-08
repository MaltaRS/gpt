import { QueryClient } from "@tanstack/react-query";

import { ExploreUser } from "@/connection/explore/ExploreConnection";

import { toast } from "burnt";

import api from "./api";

interface HandleFavoriteParams {
    id: string;
    userUuid?: string;
    isFavorited: boolean;
    queryClient: QueryClient;
    onSuccess?: () => void;
    onError?: () => void;
}

// Prevent concurrent favorite toggles for the same user id
const inFlightFavorites = new Set<string>();

// Determine the most accurate favorited state from cache
const resolveEffectiveIsFavorited = (
    queryClient: QueryClient,
    id: string,
    userUuid?: string,
): boolean | undefined => {
    const popularQueries = queryClient.getQueriesData<any>({
        queryKey: ["popularUsers"],
    });
    for (const [, data] of popularQueries) {
        const found = data?.pages
            ?.flatMap((p: any) => p.popularUsers || [])
            ?.find((u: ExploreUser) => String(u.id) === String(id));
        if (found) return !!found.isFavorited;
    }

    const recentQueries = queryClient.getQueriesData<any>({
        queryKey: ["recentUsers"],
    });
    for (const [, data] of recentQueries) {
        const found = data?.pages
            ?.flatMap((p: any) => p.recentUsers || [])
            ?.find((u: ExploreUser) => String(u.id) === String(id));
        if (found) return !!found.isFavorited;
    }

    const trendingQueriesCache = queryClient.getQueriesData<any>({
        queryKey: ["trendingUsers"],
    });
    for (const [, data] of trendingQueriesCache) {
        const found = data?.pages
            ?.flatMap((p: any) => p.trendingUsers || [])
            ?.find((u: ExploreUser) => String(u.id) === String(id));
        if (found) return !!found.isFavorited;
    }

    const favoriteQueries = queryClient.getQueriesData<any>({
        queryKey: ["favoritesUsers"],
    });
    for (const [, data] of favoriteQueries) {
        const found = data?.pages
            ?.flatMap((p: any) => p.favoriteUsers || [])
            ?.find((u: ExploreUser) => String(u.id) === String(id));
        if (found) return true;
    }

    const searchQueries = queryClient.getQueriesData<ExploreUser[]>({
        queryKey: ["search"],
    });
    for (const [, data] of searchQueries) {
        const found = data?.find((u) => String(u.id) === String(id));
        if (found) return !!found.isFavorited;
    }

    const byId: any = queryClient.getQueryData(["user", id]);
    if (byId) {
        if (typeof byId.isFavorited === "boolean") return byId.isFavorited;
        if (byId.user && typeof byId.user.isFavorited === "boolean")
            return byId.user.isFavorited;
    }
    if (userUuid) {
        const byUuid: any = queryClient.getQueryData(["user", userUuid]);
        if (byUuid) {
            if (typeof byUuid.isFavorited === "boolean")
                return byUuid.isFavorited;
            if (byUuid.user && typeof byUuid.user.isFavorited === "boolean")
                return byUuid.user.isFavorited;
        }
    }
    return undefined;
};

export const handleFavorite = async ({
    id,
    userUuid,
    isFavorited,
    queryClient,
    onSuccess,
    onError,
}: HandleFavoriteParams) => {
    if (inFlightFavorites.has(id)) {
        return;
    }
    inFlightFavorites.add(id);
    try {
        const cached = resolveEffectiveIsFavorited(queryClient, id, userUuid);
        const effectiveIsFavorited =
            typeof cached === "boolean" ? cached : isFavorited;

        if (effectiveIsFavorited) {
            await api.delete(`/user/favorites/${id}`);
        } else {
            await api.post("/user/favorites", {
                userId: id,
            });
        }

        // Update all popularUsers queries (any filters) optimistically
        const popularQueries = queryClient.getQueriesData<any>({
            queryKey: ["popularUsers"],
        });
        popularQueries.forEach(([key, data]) => {
            if (!data) return;
            queryClient.setQueryData(key, {
                ...data,
                pages: data.pages?.map((page: any) => ({
                    ...page,
                    popularUsers: page.popularUsers?.map((item: ExploreUser) =>
                        String(item.id) === String(id)
                            ? { ...item, isFavorited: !effectiveIsFavorited }
                            : item,
                    ),
                })),
            });
        });

        // Update all recentUsers queries optimistically
        const recentQueries = queryClient.getQueriesData<any>({
            queryKey: ["recentUsers"],
        });
        recentQueries.forEach(([key, data]) => {
            if (!data) return;
            queryClient.setQueryData(key, {
                ...data,
                pages: data.pages?.map((page: any) => ({
                    ...page,
                    recentUsers: page.recentUsers?.map((item: ExploreUser) =>
                        String(item.id) === String(id)
                            ? { ...item, isFavorited: !effectiveIsFavorited }
                            : item,
                    ),
                })),
            });
        });

        // Update all trendingUsers queries optimistically
        const trendingQueries = queryClient.getQueriesData<any>({
            queryKey: ["trendingUsers"],
        });
        trendingQueries.forEach(([key, data]) => {
            if (!data) return;
            queryClient.setQueryData(key, {
                ...data,
                pages: data.pages?.map((page: any) => ({
                    ...page,
                    trendingUsers: page.trendingUsers?.map(
                        (item: ExploreUser) =>
                            String(item.id) === String(id)
                                ? {
                                      ...item,
                                      isFavorited: !effectiveIsFavorited,
                                  }
                                : item,
                    ),
                })),
            });
        });

        // Update favoritesUsers queries (remove or add item)
        const favoriteQueries = queryClient.getQueriesData<any>({
            queryKey: ["favoritesUsers"],
        });

        const findCandidateFromCaches = (): ExploreUser | undefined => {
            // Try popular queries first
            for (const [, data] of popularQueries) {
                const candidate = data?.pages
                    ?.flatMap((p: any) => p.popularUsers || [])
                    ?.find((u: ExploreUser) => String(u.id) === String(id));
                if (candidate) return candidate;
            }
            // Then recent queries
            for (const [, data] of recentQueries) {
                const candidate = data?.pages
                    ?.flatMap((p: any) => p.recentUsers || [])
                    ?.find((u: ExploreUser) => String(u.id) === String(id));
                if (candidate) return candidate;
            }
            // Then trending queries
            const trendingQueries = queryClient.getQueriesData<any>({
                queryKey: ["trendingUsers"],
            });
            for (const [, data] of trendingQueries) {
                const candidate = data?.pages
                    ?.flatMap((p: any) => p.trendingUsers || [])
                    ?.find((u: ExploreUser) => String(u.id) === String(id));
                if (candidate) return candidate;
            }
            // Then search queries
            const searchQueries = queryClient.getQueriesData<ExploreUser[]>({
                queryKey: ["search"],
            });
            for (const [, data] of searchQueries) {
                const candidate = data?.find(
                    (u: ExploreUser) => String(u.id) === String(id),
                );
                if (candidate) return candidate;
            }
            // Then user detail by id
            const userById: any = queryClient.getQueryData(["user", id]);
            if (userById?.user) return { ...userById.user, isFavorited: true };
            // Then user detail by uuid
            if (userUuid) {
                const userByUuid: any = queryClient.getQueryData([
                    "user",
                    userUuid,
                ]);
                if (userByUuid?.user)
                    return { ...userByUuid.user, isFavorited: true };
            }
            return undefined;
        };

        favoriteQueries.forEach(([key, data]) => {
            if (!data) return;
            if (effectiveIsFavorited) {
                // Removing from favorites
                queryClient.setQueryData(key, {
                    ...data,
                    pages: data.pages?.map((page: any) => ({
                        ...page,
                        favoriteUsers: page.favoriteUsers?.filter(
                            (item: ExploreUser) =>
                                String(item.id) !== String(id),
                        ),
                    })),
                    total: Math.max(0, (data.total ?? 1) - 1),
                });
            } else {
                // Adding to favorites
                const candidate = findCandidateFromCaches();
                if (!candidate) return; // If we don't have the entity, skip local add
                const newItem = { ...candidate, isFavorited: true };
                queryClient.setQueryData(key, {
                    ...data,
                    pages: data.pages?.map((page: any, index: number) => ({
                        ...page,
                        favoriteUsers:
                            index === 0
                                ? [newItem, ...(page.favoriteUsers || [])]
                                : page.favoriteUsers,
                    })),
                    total: (data.total ?? 0) + 1,
                });
            }
        });

        // Update user detail caches
        queryClient.setQueryData(["user", id], (prev: any) => {
            if (!prev) return prev;
            return {
                ...prev,
                isFavorited: !effectiveIsFavorited,
                user: prev.user ? { ...prev.user } : prev.user,
            };
        });
        if (userUuid) {
            queryClient.setQueryData(["user", userUuid], (prev: any) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    isFavorited: !effectiveIsFavorited,
                    user: prev.user ? { ...prev.user } : prev.user,
                };
            });
        }

        // Update all search results arrays
        const searchQueries = queryClient.getQueriesData<ExploreUser[]>({
            queryKey: ["search"],
        });
        searchQueries.forEach(([queryKey, data]) => {
            if (!data) return;
            queryClient.setQueryData(
                queryKey,
                data.map((item) =>
                    String(item.id) === String(id)
                        ? { ...item, isFavorited: !effectiveIsFavorited }
                        : item,
                ),
            );
        });

        onSuccess?.();
    } catch (error) {
        const status = (error as any)?.response?.status as number | undefined;
        const cached = resolveEffectiveIsFavorited(queryClient, id, userUuid);
        const effectiveIsFavorited =
            typeof cached === "boolean" ? cached : isFavorited;

        const isAddOperation = !effectiveIsFavorited;
        const isRemoveOperation = effectiveIsFavorited;

        if (
            (isAddOperation && status === 409) ||
            (isRemoveOperation && status === 404)
        ) {
            // Desired state already true server-side; ensure caches reflect it and treat as success
            const desiredFavorited = isAddOperation ? true : false;

            const popularQueries = queryClient.getQueriesData<any>({
                queryKey: ["popularUsers"],
            });
            popularQueries.forEach(([key, data]) => {
                if (!data) return;
                queryClient.setQueryData(key, {
                    ...data,
                    pages: data.pages?.map((page: any) => ({
                        ...page,
                        popularUsers: page.popularUsers?.map(
                            (item: ExploreUser) =>
                                String(item.id) === String(id)
                                    ? { ...item, isFavorited: desiredFavorited }
                                    : item,
                        ),
                    })),
                });
            });

            const recentQueries = queryClient.getQueriesData<any>({
                queryKey: ["recentUsers"],
            });
            recentQueries.forEach(([key, data]) => {
                if (!data) return;
                queryClient.setQueryData(key, {
                    ...data,
                    pages: data.pages?.map((page: any) => ({
                        ...page,
                        recentUsers: page.recentUsers?.map(
                            (item: ExploreUser) =>
                                String(item.id) === String(id)
                                    ? { ...item, isFavorited: desiredFavorited }
                                    : item,
                        ),
                    })),
                });
            });

            const trendingQueries = queryClient.getQueriesData<any>({
                queryKey: ["trendingUsers"],
            });
            trendingQueries.forEach(([key, data]) => {
                if (!data) return;
                queryClient.setQueryData(key, {
                    ...data,
                    pages: data.pages?.map((page: any) => ({
                        ...page,
                        trendingUsers: page.trendingUsers?.map(
                            (item: ExploreUser) =>
                                String(item.id) === String(id)
                                    ? { ...item, isFavorited: desiredFavorited }
                                    : item,
                        ),
                    })),
                });
            });

            const favoriteQueries = queryClient.getQueriesData<any>({
                queryKey: ["favoritesUsers"],
            });
            favoriteQueries.forEach(([key, data]) => {
                if (!data) return;
                if (!desiredFavorited) {
                    queryClient.setQueryData(key, {
                        ...data,
                        pages: data.pages?.map((page: any) => ({
                            ...page,
                            favoriteUsers: page.favoriteUsers?.filter(
                                (item: ExploreUser) =>
                                    String(item.id) !== String(id),
                            ),
                        })),
                        total: Math.max(0, (data.total ?? 1) - 1),
                    });
                }
            });

            const searchQueries = queryClient.getQueriesData<ExploreUser[]>({
                queryKey: ["search"],
            });
            searchQueries.forEach(([queryKey, data]) => {
                if (!data) return;
                queryClient.setQueryData(
                    queryKey,
                    data.map((item) =>
                        String(item.id) === String(id)
                            ? { ...item, isFavorited: desiredFavorited }
                            : item,
                    ),
                );
            });

            queryClient.setQueryData(["user", id], (prev: any) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    isFavorited: desiredFavorited,
                    user: prev.user ? { ...prev.user } : prev.user,
                };
            });
            if (userUuid) {
                queryClient.setQueryData(["user", userUuid], (prev: any) => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        isFavorited: desiredFavorited,
                        user: prev.user ? { ...prev.user } : prev.user,
                    };
                });
            }

            onSuccess?.();
        } else {
            console.error("Erro ao (des)favoritar:", error);
            toast({
                title: "Erro ao processar sua solicitação!",
                haptic: "error",
                duration: 2,
                preset: "error",
                from: "top",
            });
            onError?.();
        }
    } finally {
        inFlightFavorites.delete(id);
    }
};
