"use client";

import { useQuery } from "@tanstack/react-query";
import { Mail, MessageSquareText } from "lucide-react";
import { useEffect } from "react";
import { authService } from "@/src/apiservice/authService";
import type { Channel } from "@/src/types/auth.types";

const CHANNELS = [
  { value: "sms", label: "SMS", text: "To your mobile number", icon: MessageSquareText },
  { value: "email", label: "Email", text: "To your email address", icon: Mail },
] as const;

/** The ways to send a code that the hospital has set up. */
export const useChannels = () => useQuery({ queryKey: ["channels"], queryFn: authService.channels, staleTime: Infinity });

/** Where the code should go. A way the hospital has not set up yet cannot be chosen. */
export function ChannelChoice({ value, onChange }: { value: Channel; onChange: (value: Channel) => void }) {
  const { data } = useChannels();
  // Starts on the one that works when the hospital has set up only one
  const other = value === "sms" ? "email" : "sms";
  const move = Boolean(data && !data[value] && data[other]);
  useEffect(() => {
    if (move) onChange(other);
  }, [move, other, onChange]);
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Send my code by</legend>
      <div className="grid grid-cols-2 gap-3">
        {CHANNELS.map(({ value: channel, label, text, icon: Icon }) => (
          <label key={channel} className="group relative flex cursor-pointer flex-col gap-2 rounded-2xl border border-input bg-card p-4 transition-[border-color,box-shadow,background-color] duration-quick hover:border-primary/60 has-checked:border-primary has-checked:bg-secondary has-checked:shadow-card has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-disabled:cursor-not-allowed has-disabled:opacity-60">
            <input type="radio" name="channel" value={channel} checked={value === channel} disabled={data && !data[channel]} onChange={() => onChange(channel)} className="absolute top-4 right-4 size-5 accent-primary" />
            <Icon className="size-6 text-primary" aria-hidden />
            <span>
              <span className="block font-semibold">{label}</span>
              <span className="block text-sm text-muted-foreground">{data && !data[channel] ? "Coming soon" : text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
