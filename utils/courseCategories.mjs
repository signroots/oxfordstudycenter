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
