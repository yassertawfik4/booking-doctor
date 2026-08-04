import { lazy, Suspense, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import LaboratoriesSearchHero from "../components/LaboratoriesSearchHero";

const LaboratoryDirectoryResults = lazy(
  () => import("../components/LaboratoryDirectoryResults"),
);

export default function Laboratories() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");

  useEffect(() => {
    const handle = window.setTimeout(() => {
      const next = new URLSearchParams();
      if (search) next.set("search", search);
      if (city) next.set("city", city);
      setSearchParams(next, { replace: true });
    }, 250);

    return () => window.clearTimeout(handle);
  }, [city, search, setSearchParams]);

  const laboratoriesQuery = useQuery({
    queryKey: ["laboratories", { search, city }],
    queryFn: async () => {
      const { listLaboratories } = await import("../api/laboratoriesApi");
      return listLaboratories({ search, city, pageSize: 100 });
    },
    staleTime: 5 * 60 * 1000,
  });

  const citiesQuery = useQuery({
    queryKey: ["laboratories", "cities"],
    queryFn: async () => {
      const { listLaboratoryCities } = await import(
        "../api/laboratoriesApi"
      );
      return listLaboratoryCities();
    },
    staleTime: 10 * 60 * 1000,
  });

  return (
    <main id="main-content" className="min-h-screen bg-page">
      <LaboratoriesSearchHero
        search={search}
        city={city}
        cities={citiesQuery.data ?? []}
        onSearchChange={setSearch}
        onCityChange={setCity}
      />
      <Suspense
        fallback={
          <section
            aria-label="Loading laboratory results"
            className="mx-auto min-h-72 max-w-7xl px-6 py-12"
          />
        }
      >
        <LaboratoryDirectoryResults
          laboratories={laboratoriesQuery.data?.laboratories ?? []}
          total={laboratoriesQuery.data?.total ?? 0}
          isLoading={laboratoriesQuery.isLoading}
          error={laboratoriesQuery.error}
        />
      </Suspense>
    </main>
  );
}
