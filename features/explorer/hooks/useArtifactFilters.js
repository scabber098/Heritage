"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";

export function buildQueryString(filters) {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.gallery) params.set("gallery", filters.gallery);
  if (filters.category) params.set("category", filters.category);
  if (filters.period) params.set("period", filters.period);
  if (filters.sort) params.set("sort", filters.sort);
  return params.toString();
}

export const emptyFilters = {
  q: "",
  gallery: "",
  category: "",
  period: "",
  sort: "",
};

export function useArtifactFilters(initialFilters, initialArtifacts) {
  const [filters, setFilters] = useState(initialFilters);
  const [retries, setRetries] = useState(0);
  const debouncedQuery = useDebounce(filters.q, 300);

  const queryString = buildQueryString({ ...filters, q: debouncedQuery });
  const requestKey = `${queryString}#${retries}`;

  const [result, setResult] = useState({
    key: `${buildQueryString(initialFilters)}#0`,
    artifacts: initialArtifacts,
    failed: false,
  });

  useEffect(() => {
    if (result.key === requestKey) return;

    const controller = new AbortController();
    fetch(`/api/artifacts${queryString ? `?${queryString}` : ""}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.json();
      })
      .then((json) => setResult({ key: requestKey, artifacts: json.data, failed: false }))
      .catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setResult({ key: requestKey, artifacts: [], failed: true });
      });

    return () => controller.abort();
  }, [requestKey, queryString, result.key]);

  useEffect(() => {
    const target = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;
    window.history.replaceState(null, "", target);
  }, [queryString]);

  const update = (changes) => setFilters((current) => ({ ...current, ...changes }));
  const reset = () => setFilters(emptyFilters);
  const retry = () => setRetries((value) => value + 1);

  const hasActiveFilters =
    filters.q.trim() !== "" ||
    filters.gallery !== "" ||
    filters.category !== "" ||
    filters.period !== "" ||
    filters.sort !== "";

  return {
    filters,
    update,
    reset,
    retry,
    hasActiveFilters,
    artifacts: result.artifacts,
    failed: result.failed && result.key === requestKey,
    loading: result.key !== requestKey,
  };
}
