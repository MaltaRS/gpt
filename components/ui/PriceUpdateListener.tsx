import React, { useEffect, useRef, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/Context/AuthProvider";
import { useSocket } from "@/Context/SocketProvider";
import { Alert } from "react-native";
import { useTranslation } from "react-i18next";

interface PriceUpdateEvent {
    userId: number;
    newPrice: number;
}

interface BatchedPriceUpdate {
    userId: number;
    newPrice: number;
    timestamp: number;
}

// Cache inteligente para rastrear usuários em queries
interface UserQueryCache {
    [userId: number]: {
        queries: string[];
        lastSeen: number;
        price: string;
    };
}

export const PriceUpdateListener: React.FC = () => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const queryClient = useQueryClient();
    const { t } = useTranslation();

    const userQueryCacheRef = useRef<UserQueryCache>({});
    const pendingUpdatesRef = useRef<Map<number, BatchedPriceUpdate>>(
        new Map(),
    );
    const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const DEBOUNCE_DELAY = 500;

    const cleanupCache = useCallback(() => {
        const now = Date.now();
        const CACHE_TTL = 5 * 60 * 1000; // 5 minutos

        Object.keys(userQueryCacheRef.current).forEach((userId) => {
            if (
                now - userQueryCacheRef.current[Number(userId)].lastSeen >
                CACHE_TTL
            ) {
                delete userQueryCacheRef.current[Number(userId)];
            }
        });
    }, []);

    const updateUserCache = useCallback(
        (queryKey: string[], queryData: any) => {
            if (!queryData) return;

            const extractUsers = (
                data: any,
            ): { id: number; price: string }[] => {
                if (Array.isArray(data)) {
                    return data.filter(
                        (item) => item && typeof item.id === "number",
                    );
                }

                // Para infinite queries
                if (data && typeof data === "object" && "pages" in data) {
                    const users: { id: number; price: string }[] = [];
                    data.pages.forEach((page: any) => {
                        Object.keys(page).forEach((key) => {
                            if (Array.isArray(page[key])) {
                                users.push(...extractUsers(page[key]));
                            }
                        });
                    });
                    return users;
                }

                return [];
            };

            const users = extractUsers(queryData);
            const now = Date.now();
            const queryKeyStr = JSON.stringify(queryKey);

            users.forEach((userData) => {
                const userId = userData.id;
                if (!userQueryCacheRef.current[userId]) {
                    userQueryCacheRef.current[userId] = {
                        queries: [],
                        lastSeen: now,
                        price: userData.price || "0",
                    };
                }

                if (
                    !userQueryCacheRef.current[userId].queries.includes(
                        queryKeyStr,
                    )
                ) {
                    userQueryCacheRef.current[userId].queries.push(queryKeyStr);
                }

                userQueryCacheRef.current[userId].lastSeen = now;
            });
        },
        [],
    );

    const processBatchedUpdates = useCallback(() => {
        const updates = Array.from(pendingUpdatesRef.current.values());
        pendingUpdatesRef.current.clear();

        if (updates.length === 0) return;

        console.log(
            `[PriceUpdateListener] Processing ${updates.length} batched price updates`,
        );

        let totalUsersFound = 0;
        let currentUserUpdated = false;
        let currentUserNewPrice = 0;

        const queriesToCheck = new Set<string>();

        updates.forEach((update) => {
            const userCache = userQueryCacheRef.current[update.userId];
            if (userCache) {
                userCache.queries.forEach((queryStr) =>
                    queriesToCheck.add(queryStr),
                );
                userCache.price = update.newPrice.toString();
                totalUsersFound++;
            }

            if (user && Number(update.userId) === Number(user.id)) {
                currentUserUpdated = true;
                currentUserNewPrice = update.newPrice;
            }
        });

        queriesToCheck.forEach((queryStr) => {
            const queryKey = JSON.parse(queryStr);
            const queryData = queryClient.getQueryData(queryKey);

            if (!queryData) return;

            let queryUpdated = false;

            const updatePricesInData = (data: any): any => {
                if (Array.isArray(data)) {
                    return data.map((userItem) => {
                        if (userItem && typeof userItem.id === "number") {
                            const update = updates.find(
                                (u) => u.userId === userItem.id,
                            );
                            if (update) {
                                queryUpdated = true;
                                return {
                                    ...userItem,
                                    price: update.newPrice.toString(),
                                };
                            }
                        }
                        return userItem;
                    });
                }
                return data;
            };

            if (
                queryData &&
                typeof queryData === "object" &&
                "pages" in queryData
            ) {
                const infiniteData = queryData as any;
                const updatedPages = infiniteData.pages.map((page: any) => {
                    const userListKey = Object.keys(page).find(
                        (key) =>
                            Array.isArray(page[key]) &&
                            page[key].length > 0 &&
                            page[key][0] &&
                            typeof page[key][0].id === "number",
                    );

                    if (userListKey) {
                        return {
                            ...page,
                            [userListKey]: updatePricesInData(
                                page[userListKey],
                            ),
                        };
                    }
                    return page;
                });

                if (queryUpdated) {
                    queryClient.setQueryData(queryKey, {
                        ...infiniteData,
                        pages: updatedPages,
                    });
                }
            } else {
                const updatedData = updatePricesInData(queryData);
                if (queryUpdated) {
                    queryClient.setQueryData(queryKey, updatedData);
                }
            }
        });

        if (totalUsersFound === 0) {
            queryClient.invalidateQueries({ queryKey: ["rankingTop10"] });
        }

        if (currentUserUpdated) {
            const newPriceFormatted = (
                currentUserNewPrice / 100
            ).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
            });

            Alert.alert(
                t("Preço atualizado"),
                t("Seu preço foi atualizado para {{price}}", {
                    price: newPriceFormatted,
                }),
                [{ text: "OK" }],
            );
        }

        console.log(
            `[PriceUpdateListener] Processed ${updates.length} updates, found ${totalUsersFound} users in cache`,
        );
    }, [queryClient, user, t]);

    const addToBatch = useCallback(
        (eventData: PriceUpdateEvent) => {
            pendingUpdatesRef.current.set(eventData.userId, {
                ...eventData,
                timestamp: Date.now(),
            });

            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }

            debounceTimeoutRef.current = setTimeout(() => {
                processBatchedUpdates();
            }, DEBOUNCE_DELAY);
        },
        [processBatchedUpdates],
    );

    useEffect(() => {
        const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
            if (event.type === "added" || event.type === "updated") {
                const queryKey = event.query.queryKey;
                if (
                    [
                        "popularUsers",
                        "recentUsers",
                        "trendingUsers",
                        "favoritesUsers",
                        "rankingTop10",
                    ].includes(queryKey[0] as string)
                ) {
                    const queryData = queryClient.getQueryData(queryKey);
                    if (queryData) {
                        updateUserCache(queryKey, queryData);
                    }
                }
            }
        });

        return unsubscribe;
    }, [queryClient, updateUserCache]);

    useEffect(() => {
        const cleanupInterval = setInterval(cleanupCache, 10 * 60 * 1000); // 10 minutos
        return () => clearInterval(cleanupInterval);
    }, [cleanupCache]);

    useEffect(() => {
        if (!socket) return;

        const handlePriceUpdate = (eventData: PriceUpdateEvent) => {
            console.log(
                "[PriceUpdateListener] Received price update for user:",
                eventData.userId,
                "new price:",
                eventData.newPrice,
            );

            addToBatch(eventData);
        };

        socket.on("userPriceUpdated", handlePriceUpdate);

        return () => {
            socket.off("userPriceUpdated", handlePriceUpdate);
            if (debounceTimeoutRef.current) {
                clearTimeout(debounceTimeoutRef.current);
            }
        };
    }, [socket, addToBatch]);

    return null; // Este componente não renderiza nada visual
};
