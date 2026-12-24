"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { doctorService } from "@/src/apiservice/doctorService";
import { homeOf, useAuth } from "@/src/app/provider/AuthProvider";
import { Avatar } from "@/src/components/shared/Avatar";
import { Logo } from "@/src/components/shared/Logo";
import { QueryView } from "@/src/components/shared/States";
import { departmentIcon } from "@/src/lib/departmentIcons";
import { money } from "@/src/lib/format";
import { workingDays } from "@/src/lib/schedule";
import { DoctorFinder } from "./DoctorFinder";

const STEPS = [
  ["Book", "Choose a department, a doctor and a free time. The desk confirms it."],
  ["Check in", "Give your name at reception and get your queue number."],
  ["See the doctor", "Your diagnosis, prescription and lab requests are saved to your record."],
  ["Take it home", "Open your prescription, lab reports and bill from your phone, any time."],
];

export function HomePage() {
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["directory"], queryFn: doctorService.directory });
  const [department, setDepartment] = useState("");

  return (
    <div className="bg-card">
      <div className="bg-deep text-white">
        <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <Logo light />
          <nav aria-label="Main" className="flex items-center gap-2 sm:gap-6">
            <a href="#departments" className="hidden hover:underline sm:block">Departments</a>
            <a href="#doctors" className="hidden hover:underline sm:block">Doctors</a>
            <Link href={user ? homeOf(user) : "/login"} className={cn(buttonVariants({ variant: "secondary" }))}>
              {user ? "Open my account" : "Sign in"}
            </Link>
          </nav>
        </header>
        <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pt-8 pb-16 sm:px-8 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-16 lg:pt-14 lg:pb-24">
          <div>
            <p lang="bn" className="font-display text-2xl text-mint">সেবালয়, যত্নের ঠিকানা</p>
            <h1 className="mt-4 text-5xl leading-[1.05] font-bold tracking-tight sm:text-6xl">See the right doctor without the long wait.</h1>
            <p className="mt-6 max-w-md text-lg text-white/80">Pick a time that is really free, come when it is your turn, and keep every prescription and report in one place.</p>
          </div>
          {query.data ? <DoctorFinder directory={query.data} /> : query.isPending ? <Skeleton className="h-112 rounded-2xl bg-white/15" /> : <div className="rounded-2xl bg-card text-foreground"><QueryView query={query}>{() => null}</QueryView></div>}
        </section>
      </div>

      {query.data && (
        <>
          <section id="departments" className="mx-auto max-w-7xl scroll-mt-6 px-4 py-16 sm:px-8 lg:py-24">
            <h2 className="text-4xl font-bold tracking-tight text-deep">Departments</h2>
            <ul className="mt-8 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
              {query.data.departments.map((d) => {
                const Icon = departmentIcon(d.icon);
                return (
                  <li key={d._id} className="border-t">
                    <a href="#doctors" onClick={() => setDepartment(d._id)} className="group flex items-start gap-4 py-5">
                      <Icon className="mt-1 size-6 shrink-0 text-primary" aria-hidden />
                      <span>
                        <span className="block font-display text-xl font-semibold text-deep group-hover:underline">{d.name}</span>
                        <span className="text-muted-foreground">{d.description}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>

          <section id="doctors" className="scroll-mt-0 bg-background">
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-24">
              <h2 className="text-4xl font-bold tracking-tight text-deep">Our doctors</h2>
              <div role="group" aria-label="Department" className="mt-6 flex flex-wrap gap-2">
                {[{ _id: "", name: "All" }, ...query.data.departments].map((d) => (
                  <button key={d._id} type="button" aria-pressed={department === d._id} onClick={() => setDepartment(d._id)} className={cn("h-10 rounded-full border px-4 font-medium transition-colors", department === d._id ? "border-primary bg-primary text-white" : "border-input bg-card hover:border-primary")}>
                    {d.name}
                  </button>
                ))}
              </div>
              <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {query.data.doctors
                  .filter((d) => !department || d.departmentId === department)
                  .map((d) => (
                    <li key={d._id} className="flex flex-col rounded-2xl border bg-card p-5">
                      <div className="flex items-center gap-4">
                        <Avatar name={d.name} className="size-14 text-lg" />
                        <div className="min-w-0">
                          <h3 className="text-lg leading-tight font-semibold text-deep">{d.name}</h3>
                          <p className="text-muted-foreground">{d.specialization}</p>
                        </div>
                      </div>
                      <p className="mt-4 text-sm">{d.qualifications}</p>
                      <p className="mt-1 mb-5 text-sm text-muted-foreground">Sees patients on {workingDays(d.weeklySchedule)}</p>
                      <div className="mt-auto flex items-center justify-between border-t pt-4">
                        <span className="font-semibold">{money(d.consultationFee)}</span>
                        <Link href={`/patient-portal/doctors?doctor=${d._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                          Book {d.name.split(" ").slice(0, 2).join(" ")}
                        </Link>
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          </section>
        </>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:py-24">
        <h2 className="text-4xl font-bold tracking-tight text-deep">How a visit works</h2>
        <ol className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t-2 border-primary pt-4">
              <h3 className="text-xl font-semibold text-deep">
                {i + 1}. {title}
              </h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </section>
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-muted-foreground sm:px-8">
          <Logo />
          <p>In an emergency, call 999. Please don&apos;t book online.</p>
        </div>
      </footer>
    </div>
  );
}
