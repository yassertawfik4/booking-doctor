import { useQuery } from "@tanstack/react-query";
import { listDoctors } from "../../doctors/api/doctorsApi";
import CommunityCallout from "../components/CommunityCallout";
import FeaturedDoctors from "../components/FeaturedDoctors";
import HomeHero from "../components/HomeHero";
import TrustStats from "../components/TrustStats";

const Home = () => {
  const featuredQuery = useQuery({
    queryKey: ["doctors", "featured", { pageSize: 4 }],
    queryFn: () => listDoctors({ pageSize: 4 }),
    staleTime: 60_000,
  });

  const doctors = featuredQuery.data?.doctors ?? [];

  return (
    <>
      <HomeHero />
      <TrustStats />
      <FeaturedDoctors doctors={doctors} />
      <CommunityCallout />
    </>
  );
};

export default Home;
