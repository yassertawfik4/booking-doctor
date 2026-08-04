import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import {
  DEFAULT_DESCRIPTION,
  getAbsoluteUrl,
  SITE_NAME,
} from "./siteMetadata";

const googleSiteVerification = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION;

function cleanPath(path) {
  const pathname = String(path || "/").split(/[?#]/)[0] || "/";
  return pathname === "/" ? pathname : pathname.replace(/\/+$/, "");
}

function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default function Seo({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image = "/social-preview.svg",
  type = "website",
  noIndex = false,
  structuredData = [],
}) {
  const location = useLocation();
  const canonicalPath = cleanPath(path ?? location.pathname);
  const canonicalUrl = getAbsoluteUrl(canonicalPath);
  const imageUrl = image ? getAbsoluteUrl(image) : null;
  const pageTitle = title
    ? title.includes(SITE_NAME)
      ? title
      : `${title} | ${SITE_NAME}`
    : `${SITE_NAME} | Doctors & Laboratory Booking in Egypt`;
  const robots = noIndex
    ? "noindex, nofollow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const schemas = (Array.isArray(structuredData)
    ? structuredData
    : [structuredData]
  ).filter(Boolean);

  return (
    <Helmet htmlAttributes={{ lang: "en" }}>
      <title>{pageTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={robots} />
      <meta name="googlebot" content={robots} />
      {googleSiteVerification ? (
        <meta
          name="google-site-verification"
          content={googleSiteVerification}
        />
      ) : null}
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_EG" />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      {imageUrl ? <meta property="og:image" content={imageUrl} /> : null}
      {imageUrl ? <meta property="og:image:alt" content={`${pageTitle} preview`} /> : null}

      <meta name="twitter:card" content={imageUrl ? "summary_large_image" : "summary"} />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={description} />
      {imageUrl ? <meta name="twitter:image" content={imageUrl} /> : null}

      {noIndex
        ? null
        : schemas.map((schema, index) => (
            <script type="application/ld+json" key={`seo-schema-${index}`}>
              {serializeJsonLd(schema)}
            </script>
          ))}
    </Helmet>
  );
}
