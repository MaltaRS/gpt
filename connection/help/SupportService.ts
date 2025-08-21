import api from "@/utils/api";

export type HelpCategoryCode = "payment" | "account" | "message" | "other";

export type CreateTicketPayload = {
  category: HelpCategoryCode;
  description: string;
  // opcional: você pode estender com subject, transactionId, attachments, etc.
  // subject?: string;
  // transactionId?: number;
};

export const supportService = {
  async createTicket(payload: CreateTicketPayload) {
    // ajuste o endpoint conforme o seu backend
    // exemplo: POST /support/tickets
    const { data } = await api.post("/support/tickets", payload);
    return data;
  },
};
