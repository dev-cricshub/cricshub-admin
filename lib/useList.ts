"use client";

import { useEffect, useState } from "react";
import { panel, Page } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";

/** A paged, searchable list from the admin API. `filters` become query parameters. */
export function useList<T>(path: string, filters: Record<string, string> = {}) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const key = JSON.stringify(filters);

  useEffect(() => setPage(0), [q, key]);

  const res = useLoad(() => {
    const p = new URLSearchParams({ page: String(page) });
    if (q) p.set("q", q);
    Object.entries(filters).forEach(([k, v]) => v && p.set(k, v));
    return panel.get<Page<T>>(`${path}?${p}`);
  }, [path, q, page, key]);

  return { ...res, q, setQ, page, setPage };
}

/** Reads one query parameter once, on the client. */
export function initialParam(name: string, fallback = ""): string {
  if (typeof window === "undefined") return fallback;
  return new URLSearchParams(window.location.search).get(name) ?? fallback;
}
