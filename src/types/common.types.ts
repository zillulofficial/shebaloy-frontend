export type Page<T> = { items: T[]; total: number; page: number; pages: number };
export type ListParams = { page?: number; limit?: number; search?: string };
export type Access = { phone?: string; temporaryPassword?: string };
export type Day = "sat" | "sun" | "mon" | "tue" | "wed" | "thu" | "fri";
