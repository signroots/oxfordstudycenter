export const SITE_ORIGIN = "https://oxfordstudycenter.com";
export const HOME_TITLE = "Fashion Design Institute in Kerala | OWEOC";
export const HOME_DESCRIPTION =
  "OWEOC is a women empowerment institution in Wandoor, Kerala. Explore fashion designing, beauty and career-focused courses with online and offline learning options.";
export const INSTITUTION_NAME =
  "Oxford Women Empowerment Online & Offline Center";
export const SOCIAL_IMAGE = SITE_ORIGIN + "/oweoc-logo.png";

export function plainDescription(value, fallback = HOME_DESCRIPTION) {
  const text = String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
  if (!text) return fallback;
  if (text.length <= 170) return text;
  const excerpt = text.slice(0, 167);
  return (
    excerpt.slice(
      0,
      excerpt.lastIndexOf(" ") > 120
        ? excerpt.lastIndexOf(" ")
        : excerpt.length,
    ) + "…"
  );
}
export function absoluteImage(value) {
  if (!value || !/^(https?:\/\/|\/(?!\/))/.test(value)) return SOCIAL_IMAGE;
  return new URL(value, SITE_ORIGIN).href;
}
export function canonicalUrl(pathname, search = "") {
  const path = pathname.replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(search);
  if (
    path === "/courses" &&
    params.get("category") &&
    params.get("category") !== "all"
  ) {
    return (
      SITE_ORIGIN +
      "/courses/category/" +
      encodeURIComponent(params.get("category"))
    );
  }
  const tab = params.get("tab");
  const suffix =
    (path === "/news" && tab === "blog") ||
    (path === "/events-gallery" && tab === "gallery")
      ? "?tab=" + tab
      : "";
  return SITE_ORIGIN + path + suffix;
}
export function institutionSchema() {
  return {
    "@type": "EducationalOrganization",
    "@id": SITE_ORIGIN + "/#institution",
    name: INSTITUTION_NAME,
    alternateName: "OWEOC",
    url: SITE_ORIGIN + "/",
    logo: SOCIAL_IMAGE,
    description: HOME_DESCRIPTION,
    telephone: "+919447260668",
    email: "oxfordwdr@gmail.com",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Khadeeja Building, Nilambur Road",
      addressLocality: "Wandoor",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
  };
}
export function courseSchema(course, url) {
  if (!course?.title) return null;
  return {
    "@type": "Course",
    "@id": url + "#course",
    name: course.title,
    url,
    description: plainDescription(
      course.description,
      "Explore " + course.title + " at OWEOC in Wandoor, Kerala.",
    ),
    provider: {
      "@type": "EducationalOrganization",
      "@id": SITE_ORIGIN + "/#institution",
      name: INSTITUTION_NAME,
      url: SITE_ORIGIN + "/",
    },
    ...(course.image ? { image: absoluteImage(course.image) } : {}),
  };
}
export function serializeSchema(value) {
  return JSON.stringify(value).replace(
    /</g,
    () => String.fromCharCode(92) + "u003c",
  );
}
