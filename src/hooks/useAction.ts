"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage } from "@/src/lib/api";

type Reply<T> = { message: string; data: T };

/** One write to the backend: shows the result as a toast, then refreshes every open list. */
export function useAction<Input, T>(action: (input: Input) => Promise<Reply<T>>, onDone?: (data: T, input: Input) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: ({ data, message }, input) => {
      toast.success(message);
      void client.invalidateQueries();
      onDone?.(data, input);
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}
