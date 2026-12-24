"use client";

import { useQuery } from "@tanstack/react-query";
import { settingService } from "@/src/apiservice/settingService";

/** The hospital's name, logo and contact details. The same for everyone, signed in or not. */
export const useHospital = () => useQuery({ queryKey: ["hospital"], queryFn: settingService.hospital, staleTime: 300_000 }).data;
