import api, { setAuthorizationHeader } from "@/utils/api";

export type ReasonCode =
  | "spam"
  | "harassment"
  | "inappropriate_content"
  | "fake_profile"
  | "scam"
  | "hate_speech"
  | "violence"
  | "copyright"
  | "underage"
  | "other";

export interface ComplaintReasonOption {
  code: ReasonCode;
  name: string;
  description: string;
}

export interface CreateComplaintRequest {
  targetId: number;   // Int (id do usuário)
  reason: ReasonCode;
  description: string;
}

export interface Complaint {
  id: string;
  creator: { id: number; username: string; name: string };
  target: { id: number; username: string; name: string };
  status: "PENDING" | "IN_REVIEW" | "RESOLVED" | "REJECTED";
  priority: "LOW" | "MEDIUM" | "HIGH";
  reason: ReasonCode | null;
  description: string;
  createdAt: string;
  updatedAt: string;
}

function handleError(err: any): never {
  // Opcional: melhora mensagens vindas do backend
  const msg =
    err?.response?.data?.message ??
    err?.message ??
    "Erro de rede ao comunicar com o servidor";
  throw new Error(Array.isArray(msg) ? msg[0] : msg);
}

class ComplaintsService {
  private basePath = "/complaints"; // sem prefixo global

  async getReasons(): Promise<ComplaintReasonOption[]> {
    try {
      await setAuthorizationHeader();
      const { data } = await api.get<ComplaintReasonOption[]>(
        `${this.basePath}/reasons`
      );
      return data; // array direto
    } catch (err) {
      handleError(err);
    }
  }

  async createComplaint(payload: CreateComplaintRequest): Promise<Complaint> {
    try {
      await setAuthorizationHeader();
      const { data } = await api.post<Complaint>(this.basePath, payload);
      return data;
    } catch (err) {
      handleError(err);
    }
  }

  async getMyComplaints(params?: { page?: number; limit?: number }) {
    try {
      await setAuthorizationHeader();
      const page = params?.page ?? 1;
      const limit = params?.limit ?? 10;
      const { data } = await api.get(`${this.basePath}/my-complaints`, {
        params: { page, limit },
      });
      return data;
    } catch (err) {
      handleError(err);
    }
  }
}

export const complaintsService = new ComplaintsService();
export type { ComplaintReasonOption as ComplaintReason };
