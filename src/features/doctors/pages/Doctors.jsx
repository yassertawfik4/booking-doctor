import { lazy, Suspense, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import DoctorsSearchHero from "../components/DoctorsSearchHero";

const DoctorDirectoryResults = lazy(
  () => import("../components/DoctorDirectoryResults"),
);
const DoctorDirectoryBenefits = lazy(
  () => import("../components/DoctorDirectoryBenefits"),
);

const PAGE_SIZE = 12;

const Doctors = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") || "",
  );
  const [categoryId, setCategoryId] = useState(
    searchParams.get("categoryId") || "",
  );
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [page, setPage] = useState(
    Number(searchParams.get("page") || 1),
  );

  useEffect(() => {
    const handle = setTimeout(() => {
      const next = new URLSearchParams();
      if (categoryId) next.set("categoryId", categoryId);
      if (city) next.set("city", city);
      if (searchInput) next.set("search", searchInput);
      if (page > 1) next.set("page", String(page));
      setSearchParams(next, { replace: true });
    }, 300);
    return () => clearTimeout(handle);
  }, [categoryId, city, searchInput, page, setSearchParams]);

  const categoriesQuery = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { listCategories } = await import(
        "../../categories/api/categoriesApi"
      );
      return listCategories();
    },
    staleTime: 5 * 60 * 1000,
  });

  const doctorsQuery = useQuery({
    queryKey: ["doctors", { categoryId, city, search: searchInput, page }],
    queryFn: async () => {
      const { listDoctors } = await import("../api/doctorsApi");
      return listDoctors({
        categoryId: categoryId || undefined,
        city: city || undefined,
        search: searchInput || undefined,
        page,
        pageSize: PAGE_SIZE,
      });
    },
    placeholderData: (previous) => previous,
  });

  const citiesQuery = useQuery({
    queryKey: ["doctors", "cities"],
    queryFn: async () => {
      const { listDoctorCities } = await import("../api/doctorsApi");
      return listDoctorCities();
    },
    staleTime: 10 * 60 * 1000,
  });

  const doctors = doctorsQuery.data?.doctors ?? [];
  const total = doctorsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const categories = categoriesQuery.data ?? [];

  const handleSearchChange = (value) => {
    setSearchInput(value);
    setPage(1);
  };

  const handleCategoryChange = (value) => {
    setCategoryId(value);
    setPage(1);
  };

  const handleCityChange = (value) => {
    setCity(value);
    setPage(1);
  };

  return (
    <main id="main-content" className="min-h-screen bg-page">
      <DoctorsSearchHero
        search={searchInput}
        categoryId={categoryId}
        city={city}
        categories={categories}
        cities={citiesQuery.data ?? []}
        categoriesLoading={categoriesQuery.isLoading}
        onSearchChange={handleSearchChange}
        onCategoryChange={handleCategoryChange}
        onCityChange={handleCityChange}
        onSearch={() => {
          setSearchInput((current) => current);
          setPage(1);
        }}
      />
      <Suspense
        fallback={
          <section
            aria-label="Loading doctor results"
            className="mx-auto min-h-72 max-w-7xl px-6 py-12"
          />
        }
      >
        <DoctorDirectoryResults
          doctors={doctors}
          total={total}
          page={page}
          totalPages={totalPages}
          isLoading={doctorsQuery.isLoading}
          error={doctorsQuery.isError ? doctorsQuery.error : null}
          onPageChange={setPage}
        />
      </Suspense>
      <Suspense fallback={null}>
        <DoctorDirectoryBenefits />
      </Suspense>
    </main>
  );
};

export default Doctors;
