import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { listLaboratories } from "../api/laboratoriesApi";
import { laboratoryCities } from "../data/laboratories";
import LaboratoriesSearchHero from "../components/LaboratoriesSearchHero";
import LaboratoryDirectoryResults from "../components/LaboratoryDirectoryResults";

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
    queryFn: () => listLaboratories({ search, city }),
    staleTime: Infinity,
  });

  return (
    <main className="min-h-screen bg-page">
      <LaboratoriesSearchHero
        search={search}
        city={city}
        cities={laboratoryCities}
        onSearchChange={setSearch}
        onCityChange={setCity}
      />
      <LaboratoryDirectoryResults
        laboratories={laboratoriesQuery.data ?? []}
        isLoading={laboratoriesQuery.isLoading}
      />
    </main>
  );
}
