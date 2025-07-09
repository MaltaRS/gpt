import api from "../utils/api";

export type CreateReviewPayload = {
    reviewerId: number;
    reviewedUserId: number;
    conversationId: number;
    rating: number;
    comment?: string;
};

export async function createReview(payload: CreateReviewPayload) {
    const { data } = await api.post("/reviews", payload);
    return data;
}
