import Seo from "./Seo";
import { getAbsoluteUrl } from "./siteMetadata";

const publicRoutes = {
  "/": {
    title: "Book Doctors & Laboratory Tests in Egypt",
    description:
      "Find verified doctors, compare trusted laboratories, and book appointments or medical tests online across Egypt with Mokamel.",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${getAbsoluteUrl("/")}#organization`,
        name: "Mokamel",
        url: getAbsoluteUrl("/"),
        logo: getAbsoluteUrl("/favicon.svg"),
        description:
          "A healthcare booking platform connecting patients with verified doctors and medical laboratories in Egypt.",
      },
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${getAbsoluteUrl("/")}#website`,
        name: "Mokamel",
        url: getAbsoluteUrl("/"),
        inLanguage: "en-EG",
      },
    ],
  },
  "/doctors": {
    title: "Find Doctors & Book Appointments in Egypt",
    description:
      "Browse verified doctors by specialty and city, compare profiles and ratings, and book a suitable appointment online.",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Doctors in Egypt",
      url: getAbsoluteUrl("/doctors"),
      description:
        "A directory of verified doctors available for online appointment booking in Egypt.",
    },
  },
  "/laboratories": {
    title: "Medical Laboratories & Lab Tests in Egypt",
    description:
      "Compare trusted medical laboratories, review tests and packages, and reserve a convenient laboratory visit online.",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Medical laboratories in Egypt",
      url: getAbsoluteUrl("/laboratories"),
      description:
        "A directory of medical laboratories and diagnostic services available to reserve online in Egypt.",
    },
  },
};

const privateRoutes = {
  "/bookings": "My Bookings",
  "/profile": "My Profile",
  "/login": "Log In",
  "/register": "Create an Account",
  "/verify-email": "Verify Email",
  "/forgot-password": "Reset Password",
  "/account-suspended": "Account Suspended",
};

export default function RouteMetadata({ pathname }) {
  const publicMetadata = publicRoutes[pathname];
  if (publicMetadata) {
    return <Seo path={pathname} {...publicMetadata} />;
  }

  if (/^\/(doctors|laboratories)\/[^/]+$/.test(pathname)) return null;

  if (pathname.startsWith("/admin")) {
    const adminTitles = {
      "/admin": "Admin Overview",
      "/admin/doctors": "Manage Doctors",
      "/admin/laboratories": "Manage Laboratories",
      "/admin/categories": "Manage Specialties",
      "/admin/slots": "Manage Appointment Slots",
      "/admin/appointments": "Manage Appointments",
      "/admin/users": "Manage Users",
      "/admin/reviews": "Manage Reviews",
    };
    const title =
      adminTitles[pathname] ||
      (pathname.includes("/record") ? "Manage Medical Record" : null) ||
      (pathname.startsWith("/admin/doctors/")
        ? "Manage Doctor Profile"
        : null) ||
      (pathname.startsWith("/admin/laboratories/")
        ? "Manage Laboratory Profile"
        : "Admin Dashboard");
    return <Seo title={title} path={pathname} noIndex />;
  }

  const privateTitle =
    privateRoutes[pathname] ||
    (pathname.startsWith("/bookings/") ? "Booking Details" : null);

  return (
    <Seo
      title={privateTitle || "Page Not Found"}
      path={pathname}
      noIndex
      description="This private Mokamel page is not available in search results."
    />
  );
}
