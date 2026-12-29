// Full organization names and logos are sourced from their official websites.
const CERTIFICATION_AUTHORITIES = {
  kgte: {
    key: "kgte",
    name: "Kerala Government Technical Examination (KGTE)",
    status: "Government of Kerala · Pareeksha Bhavan",
    logo: "/affiliations/pareeksha-bhavan.png",
    logoAlt: "Pareeksha Bhavan logo",
    source: "https://education.kerala.gov.in/pareekshabhavan/",
  },
  psc: {
    key: "psc",
    name: "Kerala Public Service Commission (PSC)",
    status: "PSC approved",
    logo: "/affiliations/kerala-psc.jpg",
    logoAlt: "Kerala Public Service Commission logo",
    source: "https://thulasi.psc.kerala.gov.in/thulasi/",
  },
  oweoc: {
    key: "oweoc",
    name: "Oxford Women Empowerment Online & Offline Center (OWEOC)",
    status: "OWEOC certification",
    logo: "/oweoc-logo.png",
    logoAlt: "Oxford Women Empowerment Online & Offline Center logo",
  },
  cdit: {
    key: "cdit",
    name: "Centre for Development of Imaging Technology (C-DIT)",
    status: "Government of Kerala",
    logo: "/affiliations/cdit.png",
    logoAlt: "C-DIT logo",
    source: "https://cdit.kerala.gov.in/",
  },
  rutronix: {
    key: "rutronix",
    name: "Kerala State Rural Women’s Electronics Industrial Co-operative Federation Ltd. (Kerala State Rutronix)",
    status: "Government of Kerala",
    logo: "/affiliations/kerala-state-rutronix.svg",
    logoAlt: "Kerala State Rutronix logo",
    source: "https://prd.kerala.gov.in/storage/pdf/img07164.pdf",
  },
};

export const COURSE_CATEGORIES = [
  {
    key: "fashion",
    name: "Fashion Designing",
    title: "Fashion Designing",
    aliases: ["Fashion Design", "Fashion Design and Garment Technology (FDGT)"],
    icon: "scissors",
    description: "Explore design, garments, and creative expression.",
    certification: "KGTE (Government) and PSC approved",
    certificationBadges: ["KGTE (Government)", "PSC approved"],
    certificationAuthorities: [CERTIFICATION_AUTHORITIES.kgte, CERTIFICATION_AUTHORITIES.psc],
    match: /fashion|garment|\bfdgt\b|aari|stitch|tailor/i,
  },
  {
    key: "beauty",
    name: "Cosmetology",
    title: "Cosmetology",
    aliases: ["Beauty", "Advanced Diploma in Cosmetology and Beauty Therapy"],
    icon: "sparkle",
    description: "Build practical skills in beauty and personal care.",
    certification: "OWEOC certification",
    certificationBadges: ["OWEOC certification"],
    certificationAuthorities: [CERTIFICATION_AUTHORITIES.oweoc],
    match: /beaut|cosmet|makeup|make-up/i,
  },
  {
    key: "it",
    name: "Information Technology",
    title: "Information Technology",
    aliases: ["IT", "Information Technology (IT)"],
    icon: "laptop",
    description: "Develop computer and digital skills for your next step.",
    certification: "C-DIT and Rutronix (Government)",
    certificationBadges: ["C-DIT", "Rutronix (Government)"],
    certificationAuthorities: [CERTIFICATION_AUTHORITIES.cdit, CERTIFICATION_AUTHORITIES.rutronix],
    match:
      /\bit\b|computer|computing|application|information technology|digital|software/i,
  },
  {
    key: "others",
    name: "Others",
    title: "Others",
    aliases: ["Other"],
    icon: "book",
    description: "Explore more programmes and discover new skills.",
    certificationBadges: [],
    certificationAuthorities: [],
    match: /^others?$/i,
  },
];

export function findCourseCategory(value) {
  const name = String(value || "").toLowerCase();
  return COURSE_CATEGORIES.find(
    (category) =>
      category.key === name ||
      category.name.toLowerCase() === name ||
      category.aliases.some((alias) => alias.toLowerCase() === name),
  );
}

export function courseInCategory(course, category) {
  if (category.key === "others")
    return category.match.test(String(course.category || "").trim());
  return category.match.test(`${course.category} ${course.title}`);
}
