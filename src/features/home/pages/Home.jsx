import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import HomeHero from "../components/HomeHero";

const SpecialtiesSlider = lazy(() => import("../components/SpecialtiesSlider"));
const OurServices = lazy(() => import("../components/OurServices"));
const FeaturedDoctors = lazy(() => import("../components/FeaturedDoctors"));
const FeaturedLaboratories = lazy(
  () => import("../components/FeaturedLaboratories"),
);
const CommunityCallout = lazy(
  () => import("../components/CommunityCallout"),
);

const Home = () => {
  const featuredQuery = useQuery({
    queryKey: ["doctors", "featured", { pageSize: 4 }],
    queryFn: async () => {
      const { listDoctors } = await import("../../doctors/api/doctorsApi");
      return listDoctors({ pageSize: 4 });
    },
    staleTime: 60_000,
  });

  const featuredLaboratoriesQuery = useQuery({
    queryKey: ["laboratories", "featured"],
    queryFn: async () => {
      const { listLaboratories } = await import(
        "../../laboratories/api/laboratoriesApi"
      );
      const { laboratories } = await listLaboratories({ page: 1, pageSize: 4 });
      return laboratories;
    },
    staleTime: Infinity,
  });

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

  const doctors = featuredQuery.data?.doctors ?? [];
  const laboratories = featuredLaboratoriesQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];

  return (
    <main id="main-content">
      <HomeHero />
      <Suspense fallback={null}>
        <SpecialtiesSlider
          categories={categories}
          isLoading={categoriesQuery.isLoading}
        />
      </Suspense>
      <Suspense fallback={null}>
        <OurServices />
      </Suspense>
      <Suspense fallback={null}>
        <FeaturedDoctors doctors={doctors} />
      </Suspense>
      <Suspense fallback={null}>
        <FeaturedLaboratories laboratories={laboratories} />
      </Suspense>
      <Suspense fallback={null}>
        <CommunityCallout />
      </Suspense>
    </main>
  );
};

export default Home;
