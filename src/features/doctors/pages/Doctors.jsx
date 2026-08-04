import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { listCategories } from "../../categories/api/categoriesApi";
import { listDoctorCities, listDoctors } from "../api/doctorsApi";
import DoctorDirectoryBenefits from "../components/DoctorDirectoryBenefits";
import DoctorDirectoryResults from "../components/DoctorDirectoryResults";
import DoctorsSearchHero from "../components/DoctorsSearchHero";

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
    queryFn: listCategories,
    staleTime: 5 * 60 * 1000,
  });

  const doctorsQuery = useQuery({
    queryKey: ["doctors", { categoryId, city, search: searchInput, page }],
    queryFn: () =>
      listDoctors({
        categoryId: categoryId || undefined,
        city: city || undefined,
        search: searchInput || undefined,
        page,
        pageSize: PAGE_SIZE,
      }),
    placeholderData: (previous) => previous,
  });

  const citiesQuery = useQuery({
    queryKey: ["doctors", "cities"],
    queryFn: listDoctorCities,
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
    <>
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
      <DoctorDirectoryResults
        doctors={doctors}
        total={total}
        page={page}
        totalPages={totalPages}
        isLoading={doctorsQuery.isLoading}
        error={doctorsQuery.isError ? doctorsQuery.error : null}
        onPageChange={setPage}
      />
      <DoctorDirectoryBenefits />
    </>
  );
};

export default Doctors;
