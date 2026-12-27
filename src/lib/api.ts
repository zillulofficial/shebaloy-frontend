import axios, { isAxiosError, type AxiosRequestConfig } from "axios";

type Envelope<T> = { success: boolean; message: string; data: T };

export const api = axios.create({ baseURL: "/api/v1", withCredentials: true, headers: { "x-shebaloy-client": "web" } });

export const statusOf = (error: unknown) => (isAxiosError(error) ? error.response?.status : undefined);

/** The message to show people. The backend writes them in plain language. */
export function errorMessage(error: unknown) {
  if (isAxiosError<{ message?: string }>(error)) {
    if (error.response?.data?.message) return error.response.data.message;
    return "The hospital server can't be reached. Check your connection and try again.";
  }
  return "Something went wrong. Please try again.";
}

const call = async <T>(config: AxiosRequestConfig) => (await api.request<Envelope<T>>(config)).data;

export const get = async <T>(url: string, params?: object) => (await call<T>({ url, params })).data;
/** Writes give back the message too, because it goes into the toast. */
export const post = <T>(url: string, data?: unknown, config?: AxiosRequestConfig) => call<T>({ ...config, method: "POST", url, data });
export const patch = <T>(url: string, data?: unknown) => call<T>({ method: "PATCH", url, data });
export const put = <T>(url: string, data?: unknown, config?: AxiosRequestConfig) => call<T>({ ...config, method: "PUT", url, data });
export const remove = <T>(url: string) => call<T>({ method: "DELETE", url });
