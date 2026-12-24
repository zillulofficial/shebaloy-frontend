"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { doctorService } from "@/src/apiservice/doctorService";
import { Avatar } from "@/src/components/shared/Avatar";
import { formatTime, shortDate, today, weekday } from "@/src/lib/format";
import { doctorPhoto } from "@/src/lib/photo";
import { firstWorkingDay } from "@/src/lib/schedule";
import type { PublicDoctor, Shift } from "@/src/types/people.types";

const WIDE = "(min-width: 64rem)";
const onResize = (listen: () => void) => {
  const query = matchMedia(WIDE);
  query.addEventListener("change", listen);
  return () => query.removeEventListener("change", listen);
};
const PLACES = ["top-36 right-[4%] [--wait:400ms]", "top-72 right-[27%] [--wait:550ms]"];

/** The next day this doctor sees patients. Today no longer counts once the last shift is over. */
function nextDay(schedule: Shift[]) {
  const day = weekday(today()).toLowerCase();
  const now = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
  const ahead = schedule.filter((s) => s.day !== day || s.end > now);
  return ahead.length ? firstWorkingDay(ahead) : null;
}

/** Two doctors with a time that is really free. Without one, or on a small screen, nothing is shown. */
export function HeroCards({ doctors }: { doctors: PublicDoctor[] }) {
  const wide = useSyncExternalStore(onResize, () => matchMedia(WIDE).matches, () => false);
  const soonest = doctors
    .flatMap((doctor) => {
      const date = nextDay(doctor.weeklySchedule);
      return date ? [{ doctor, date }] : [];
    })
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);
  const answers = useQueries({
    queries: soonest.map(({ doctor, date }) => ({ queryKey: ["slots", doctor._id, date], queryFn: () => doctorService.slots(doctor._id, date), enabled: wide })),
  });
  // Wait for all of them, so a card never changes its doctor while someone reads it
  if (!wide || answers.some((a) => a.isPending)) return null;
  const free = soonest.flatMap((s, i) => {
    const time = answers[i].data?.slots.find((slot) => slot.available)?.time;
    return time ? [{ ...s, time }] : [];
  });
  return free.slice(0, 2).map(({ doctor, date, time }, i) => (
    <Link key={doctor._id} href={`/book?doctor=${doctor._id}`} className={cn("pop-in absolute flex items-center gap-3.5 rounded-3xl bg-ink/35 py-3.5 pr-6 pl-3.5 text-white shadow-float ring-1 ring-white/30 backdrop-blur-lg backdrop-saturate-150 hover:bg-ink/50", PLACES[i])}>
      <Avatar name={doctor.name} photo={doctorPhoto(doctor)} className="size-12 rounded-2xl bg-white text-lg" />
      <span>
        <span className="block text-sm text-white/90">
          Free {date === today() ? "today" : `on ${weekday(date)} ${shortDate(date)}`} with {doctor.name}
        </span>
        <strong className="block text-lg">{formatTime(time)}</strong>
      </span>
    </Link>
  ));
}
