import api from "@/utils/api";

export type MediationReasonCode = "gave_up" | "expired" | "other" | "fraud";

export const mediationService = {
  async open(payload: { transactionId: number; reason: MediationReasonCode; description: string }) {
    const { data } = await api.post("/payments/mediation", payload);
    return data;
  },
};
