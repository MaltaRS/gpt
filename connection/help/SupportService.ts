import api from "@/utils/api";

export type HelpCategoryCode = "payment" | "account" | "message" | "other";

export type HelpTicketStatus = "OPEN" | "IN_PROGRESS" | "PENDING" | "RESOLVED" | "CLOSED";

export type CreateTicketPayload = {
  category: HelpCategoryCode;
  description: string;
  subject?: string;
  transactionId?: number;
};

export type HelpTicket = {
  id: number;
  category: HelpCategoryCode;
  subject?: string;
  status: HelpTicketStatus;
  updatedAt: string;
  createdAt: string;
  lastMessagePreview?: string;
  unread?: boolean;
};

export type HelpMessage = {
  id: number;
  ticketId: number;
  body: string;
  createdAt: string;
  sender: "USER" | "AGENT";
};

export const supportService = {
  // usado pelo HelpNewTicket
  async createTicket(payload: CreateTicketPayload) {
    const { data } = await api.post("/support/tickets", payload);
    return data;
  },

  // usados pela tela Meus Chamados (se você quiser)
  async getMyTickets(params: { search?: string; status?: string }) {
    const { data } = await api.get("/support/tickets", { params });
    return data as HelpTicket[];
  },

  async getTicket(id: number) {
    const { data } = await api.get(`/support/tickets/${id}`);
    return data as HelpTicket & { messages: HelpMessage[] };
  },

  async reply(ticketId: number, message: string) {
    const { data } = await api.post(`/support/tickets/${ticketId}/messages`, { body: message });
    return data as HelpMessage;
  },

  async close(ticketId: number) {
    await api.post(`/support/tickets/${ticketId}/close`);
  },

  async reopen(ticketId: number) {
    await api.post(`/support/tickets/${ticketId}/reopen`);
  },
};
