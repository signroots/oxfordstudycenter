// Normalize only real API content; never invent course details or reviews.
export function itemsFrom(payload) {
  if (Array.isArray(payload)) return payload;
  for (const key of ["data", "items", "reviews"])
    if (Array.isArray(payload?.[key])) return payload[key];
  return [];
}
export function textValue(value) {
  return typeof value === "string"
    ? value.trim()
    : typeof value === "number"
      ? String(value)
      : "";
}
export function categoryName(value) {
  return textValue(typeof value === "object" && value ? value.name : value);
}
export function imageSource(value) {
  if (Array.isArray(value)) return value.map(imageSource).find(Boolean) || "";
  if (value && typeof value === "object") return imageSource(value.url);
  const source = textValue(value);
  return /^(https?:\/\/|\/(?!\/))/.test(source) ? source : "";
}
export function normalizeCourses(payload) {
  return itemsFrom(payload)
    .map((course) => ({
      id: textValue(course._id ?? course.course_id ?? course.id),
      title: textValue(course.courseName || course.title || course.name),
      category: categoryName(course.category || course.category_name),
      description: textValue(
        course.description || course.summary || course.shortDescription,
      ),
      duration: textValue(course.duration || course.course_duration),
      studyMode: Array.isArray(course.mode)
        ? course.mode.map(textValue).filter(Boolean).join(", ")
        : textValue(course.mode || course.studyMode || course.study_mode),
      modes: (Array.isArray(course.mode)
        ? course.mode
        : [course.mode || course.studyMode || course.study_mode]
      )
        .map(textValue)
        .filter(Boolean),
      onlineAmount:
        typeof course.onlineAmount === "number" &&
        Number.isFinite(course.onlineAmount)
          ? course.onlineAmount
          : null,
      offlineAmount:
        typeof course.offlineAmount === "number" &&
        Number.isFinite(course.offlineAmount)
          ? course.offlineAmount
          : null,
      image: imageSource(
        course.image || course.image_url || course.cover_image,
      ),
      createdAt: textValue(course.createdAt),
      updatedAt: textValue(course.updatedAt),
    }))
    .filter((course) => course.id && course.title);
}
export function normalizeGallery(payload) {
  return itemsFrom(payload)
    .flatMap((item, itemIndex) => {
      const source = item.image_url || item.images || item.image || item.url;
      return (Array.isArray(source) ? source : [source]).map(
        (entry, index) => ({
          id: textValue(item._id ?? item.id ?? item.gallery_id),
          key: String(item._id ?? item.id ?? itemIndex) + "-" + index,
          image: imageSource(entry),
          title: textValue(entry?.title || item.title || item.caption),
          description: textValue(entry?.description || item.description),
        }),
      );
    })
    .filter((item) => item.image);
}
export function normalizeReviews(payload) {
  return itemsFrom(payload)
    .map((review, index) => ({
      id:
        textValue(review._id ?? review.contact_id ?? review.id) ||
        "review-" + index,
      name:
        [textValue(review.first_name), textValue(review.last_name)]
          .filter(Boolean)
          .join(" ") ||
        textValue(review.name) ||
        "Anonymous reviewer",
      quote: textValue(review.description || review.content),
      subject: textValue(review.subject),
      rating:
        Number(review.rating) > 0 && Number(review.rating) <= 5
          ? Number(review.rating)
          : null,
      image: imageSource(review.image || review.image_url || review.avatar),
    }))
    .filter((review) => review.quote);
}
export function categoryHref(category) {
  return category
    ? "/courses/category/" + encodeURIComponent(category)
    : "/courses";
}
export function socialLinks(value) {
  const links = Array.isArray(value)
    ? (value.find((item) => item.status === "active") || value[0])?.links
    : value;
  return Object.entries(links || {}).filter(([, href]) => {
    try {
      const url = new URL(href);
      return (
        url.protocol === "https:" && url.pathname.replace(/\//g, "").length > 0
      );
    } catch {
      return false;
    }
  });
}
