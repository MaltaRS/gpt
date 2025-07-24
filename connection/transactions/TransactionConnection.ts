import api from "@/utils/api";

export type Transaction = {
    id: string;
    amount: number;
    description: string;
    type: "PAYMENT" | "DEPOSIT" | "WITHDRAWAL" | "REFUND";
    destinationName: string;
    status: string;
    statusHistory?: { event: string; at: string }[];
    intention: "CHAT_APRESENTATION";
    createdAt: string;
    providerName?: string;
    cardBrand?: string;
    last4?: string;
    availability:
        | "AVAILABLE"
        | "WAITING"
        | "PENDING"
        | "ANALYSIS"
        | "CANCELLED";
    availableAt?: string;
    metadata?: {
        conversationId?: string;
        [key: string]: any;
    };
    installments?: number;
    items?: {
        name: string;
        amount: number;
        quantity: number;
    }[];
    paymentMethods?: any;
    conversationId?: string;
    destination?: {
        name: string;
        username?: string;
        icon: string | null;
        email?: string;
    };
};

export type TransactionsResponse = {
    transactions: Transaction[];
    totalTransactions: number;
    nextPage: number | null;
};

export const findTransactions = async (
    pageParam: number,
    filter?: string,
    availabilityFilter?: string,
): Promise<TransactionsResponse> => {
    try {
        const { data } = await api.get<TransactionsResponse>(
            "/payments/transactions",
            {
                params: {
                    offset: pageParam,
                    limit: 10,
                    ...(filter && { filter }),
                    ...(availabilityFilter && { availabilityFilter }),
                },
            },
        );

        return data;
    } catch (error: any) {
        console.error("Error fetching transactions:", error.response.data);
        return {
            transactions: [],
            totalTransactions: 0,
            nextPage: null,
        };
    }
};

export const findTransactionById = async (uuid: string) => {
    const { data } = await api.get<Transaction>(
        `/payments/transactions/${uuid}`,
    );
    return data;
};
