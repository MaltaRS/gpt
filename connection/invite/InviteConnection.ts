import api from "@/utils/api";

export interface IUser {
    id: number;
    name: string;
    username: string;
    email: string;
}

export interface IInvitation {
    id: number;
    code: string;
    inviterId: number;
    usedById?: number;
    usedAt?: string;
    createdAt: string;
    inviter: IUser;
    usedBy?: IUser;
}

export interface CreateInviteDto {
    code: string;
    inviterId: number;
    usedById?: number;
}

export interface UpdateInviteDto {
    code?: string;
    inviterId?: number;
    usedById?: number;
}

export interface UseInviteDto {
    code: string;
}

export interface InviteStats {
    totalInvites: number;
    usedInvites: number;
    pendingInvites: number;
    successRate: number;
}

export const GetAllInvitations = async (): Promise<IInvitation[]> => {
    const { data } = await api.get<IInvitation[]>("/invite");
    return data;
};

export const GetInvitationById = async (id: number): Promise<IInvitation> => {
    const { data } = await api.get<IInvitation>(`/invite/${id}`);
    return data;
};

export const GetInvitationByCode = async (
    code: string,
): Promise<IInvitation> => {
    const { data } = await api.get<IInvitation>(`/invite/code/${code}`);
    return data;
};

export const GetMyInvitations = async (): Promise<IInvitation[]> => {
    const { data } = await api.get<IInvitation[]>("/invite/my-invites");
    return data;
};

export const GetInviteStats = async (): Promise<InviteStats> => {
    const { data } = await api.get<InviteStats>("/invite/stats");
    return data;
};

export const CreateInvitation = async (
    invitation: CreateInviteDto,
): Promise<IInvitation> => {
    const { data } = await api.post<IInvitation>("/invite", invitation);
    return data;
};

export const GenerateInvitation = async (): Promise<IInvitation> => {
    const { data } = await api.post<IInvitation>("/invite/generate");
    return data;
};

export const UseInvitation = async (
    useInviteDto: UseInviteDto,
): Promise<IInvitation> => {
    const { data } = await api.post<IInvitation>("/invite/use", useInviteDto);
    return data;
};

export const UpdateInvitation = async (
    id: number,
    invitation: UpdateInviteDto,
): Promise<IInvitation> => {
    const { data } = await api.put<IInvitation>(`/invite/${id}`, invitation);
    return data;
};

export const DeleteInvitation = async (id: number): Promise<void> => {
    await api.delete(`/invite/${id}`);
};

// Legacy function to maintain compatibility with existing code
export const SaveInviteCode = async (code: string): Promise<IInvitation> => {
    return GenerateInvitation();
};
