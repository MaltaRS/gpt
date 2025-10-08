import { User } from "@/Context/AuthProvider";
import api from "@/utils/api";

type PaymentMethods = {
    balance: boolean;
    useCard: boolean;
    cardId: number | null;
    pix: boolean;
};

type CreatePaymentIntentSuccessResponse = {
    clientSecret: string | null;
    transactionId: string;
    status:
        | "requires_payment_method"
        | "requires_confirmation"
        | "succeeded"
        | "pending";
    pixKey: string | null;
};

type CreatePaymentIntentConfirmationResponse = {
    requiresConfirmation: true;
    reason: "PRICE_MISMATCH";
    serverTotal: number;
    correctItems: {
        name: string;
        description?: string;
        amount: number;
        quantity: number;
    }[];
};

type CreatePaymentIntentResponse =
    | CreatePaymentIntentSuccessResponse
    | CreatePaymentIntentConfirmationResponse;

// Type guards
export function isConfirmationResponse(
    response: CreatePaymentIntentResponse,
): response is CreatePaymentIntentConfirmationResponse {
    return (
        "requiresConfirmation" in response &&
        response.requiresConfirmation === true
    );
}

export function isSuccessResponse(
    response: CreatePaymentIntentResponse,
): response is CreatePaymentIntentSuccessResponse {
    return !isConfirmationResponse(response);
}

type CreatePaymentIntentParams = {
    intention: "CHAT_APRESENTATION";
    contact: User;
    items: {
        name: string;
        description?: string;
        amount: number;
        quantity: number;
    }[];
    metadata?: Record<string, unknown>;
    paymentMethods: PaymentMethods;
    installments?: number;
    clientAmount?: number; // Client-calculated amount for comparison
    acceptServerAmount?: boolean; // Whether client accepts server-calculated amount
};

export const findTransactionById = async (transactionId: string) => {
    try {
        const { data } = await api.get(
            `/payments/transactions/${transactionId}`,
        );

        return data;
    } catch (error) {
        console.error(error);
        return null;
    }
};

export const createPaymentIntent = async ({
    contact,
    items,
    metadata,
    intention,
    paymentMethods,
    installments,
    clientAmount,
    acceptServerAmount,
}: CreatePaymentIntentParams): Promise<CreatePaymentIntentResponse> => {
    const { data } = await api.post<CreatePaymentIntentResponse>(
        "/payments/create-payment-intent",
        {
            intention,
            description: "Envio de mensagem",
            destinationId: contact.id,
            destinationName: contact.name,
            providerName: "stripe",
            items,
            metadata,
            paymentMethods,
            installments,
            clientAmount,
            acceptServerAmount,
        },
    );

    return data;
};
