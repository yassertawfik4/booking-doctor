import { useQuery } from "@tanstack/react-query";
import { listDoctors } from "../../doctors/api/doctorsApi";
import { listLaboratories } from "../../laboratories/api/laboratoriesApi";
import CommunityCallout from "../components/CommunityCallout";
import FeaturedDoctors from "../components/FeaturedDoctors";
import FeaturedLaboratories from "../components/FeaturedLaboratories";
import HomeHero from "../components/HomeHero";
import OurServices from "../components/OurServices";
import TrustStats from "../components/TrustStats";

const Home = () => {
  const featuredQuery = useQuery({
    queryKey: ["doctors", "featured", { pageSize: 4 }],
    queryFn: () => listDoctors({ pageSize: 4 }),
    staleTime: 60_000,
  });

  const featuredLaboratoriesQuery = useQuery({
    queryKey: ["laboratories", "featured"],
    queryFn: async () => {
      const { laboratories } = await listLaboratories({ page: 1, pageSize: 4 });
      return laboratories;
    },
    staleTime: Infinity,
  });

  const doctors = featuredQuery.data?.doctors ?? [];
  const laboratories = featuredLaboratoriesQuery.data ?? [];

  return (
    <>
      <HomeHero />
      <TrustStats />
      <OurServices />
      <FeaturedDoctors doctors={doctors} />
      <FeaturedLaboratories laboratories={laboratories} />
      <CommunityCallout />
    </>
  );
};

export default Home;
