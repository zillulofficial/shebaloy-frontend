"use client";

import { useState } from "react";
import { useDebounce } from "./useDebounce";

/** Search, filters and page of a list. Changing a search or a filter goes back to page 1. */
export function useListState<F extends Record<string, string>>(initial: F, limit = 10, startSearch = "") {
  const [search, setSearchValue] = useState(startSearch);
  const [filters, setFilters] = useState(initial);
  const [page, setPage] = useState(1);
  const settled = useDebounce(search);
  const used = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "")) as Partial<F>;
  return {
    search,
    setSearch: (value: string) => {
      setSearchValue(value);
      setPage(1);
    },
    filters,
    setFilter: (key: keyof F, value: string) => {
      setFilters((f) => ({ ...f, [key]: value }));
      setPage(1);
    },
    page,
    setPage,
    params: { page, limit, ...used, ...(settled && { search: settled }) },
  };
}
