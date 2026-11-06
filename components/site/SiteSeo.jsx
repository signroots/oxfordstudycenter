import React from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import {
  HOME_TITLE,
  HOME_DESCRIPTION,
  SITE_ORIGIN,
  SOCIAL_IMAGE,
  absoluteImage,
  canonicalUrl,
  plainDescription,
  institutionSchema,
  courseSchema,
  serializeSchema,
} from "../../utils/seo.mjs";

export default function SiteSeo({
  title,
  description,
  image,
  noindex = false,
  course,
  organization = false,
}) {
  const { pathname, search } = useLocation();
  const home = pathname.replace(/\/+$/, "") === "/academy";
  const pageTitle = home
    ? HOME_TITLE
    : (title || "Fashion Design & Women Empowerment in Kerala") + " | OWEOC";
  const summary = plainDescription(description, HOME_DESCRIPTION);
  const canonical = canonicalUrl(pathname, search);
  const preview = absoluteImage(image);
  const params = new URLSearchParams(search);
  const robots =
    noindex || params.has("q") || params.get("type") === "review"
      ? "noindex, follow"
      : "index, follow, max-image-preview:large";
  const graph = [
    {
      "@type": "WebPage",
      "@id": canonical + "#webpage",
      url: canonical,
      name: pageTitle,
      description: summary,
      inLanguage: "en-IN",
      about: { "@id": SITE_ORIGIN + "/academy#institution" },
    },
  ];
  if (home || organization) graph.push(institutionSchema());
  if (home)
    graph.push({
      "@type": "WebSite",
      "@id": SITE_ORIGIN + "/academy#website",
      url: SITE_ORIGIN + "/academy",
      name: "OWEOC",
      inLanguage: "en-IN",
      publisher: { "@id": SITE_ORIGIN + "/academy#institution" },
    });
  const programme = courseSchema(course, canonical);
  if (programme) graph.push(programme);
  return (
    <Helmet>
      <title>{pageTitle}</title>
      <meta name="description" content={summary} />
      <meta name="robots" content={robots} />
      <link rel="canonical" href={canonical} />
      <meta property="og:site_name" content="OWEOC" />
      <meta property="og:locale" content="en_IN" />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={summary} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={preview} />
      <meta
        property="og:image:alt"
        content={
          preview === SOCIAL_IMAGE
            ? "OWEOC — Oxford Women Empowerment Online & Offline Center"
            : title || "OWEOC"
        }
      />
      <meta name="twitter:card" content="summary" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={summary} />
      <meta name="twitter:image" content={preview} />
      <meta
        name="twitter:image:alt"
        content={preview === SOCIAL_IMAGE ? "OWEOC logo" : title || "OWEOC"}
      />
      <script type="application/ld+json">
        {serializeSchema({ "@context": "https://schema.org", "@graph": graph })}
      </script>
    </Helmet>
  );
}
