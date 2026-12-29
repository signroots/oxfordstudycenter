import { scrollToSection } from "../utils/scroll";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { useAcademyData } from "../context/AcademyContext";
import API_ENDPOINTS from "../config/endpoints";
import { useAcademyResource } from "../hooks/useAcademyResource";
import {
  categoryHref,
  categoryName,
  itemsFrom,
  normalizeCourses,
} from "../utils/landingData.mjs";
import {
  PageFrame,
  PageHero,
  ContentState,
  Pagination,
  AdmissionsBanner,
} from "../components/site/PageFrame";
import { Icon } from "../components/landing/LandingUI";
import CourseTile from "../components/site/CourseTile";
import CertificationHighlights from "../components/site/CertificationHighlights";
import {
  COURSE_CATEGORIES,
  courseInCategory,
  findCourseCategory,
} from "../utils/courseCategories.mjs";

export default function AcademyCourses() {
  const { categoryName: routeCategory } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const {
    categories: rawCategories,
    courses: rawCourses,
    resourceLoading,
    error,
    resourceErrors,
    refetch,
  } = useAcademyData();
  const categories = useMemo(
    () => [
      ...new Set(itemsFrom(rawCategories).map(categoryName).filter(Boolean)),
    ],
    [rawCategories],
  );
  const param = routeCategory || params.get("category") || "all";
  const slug = (name) =>
    name
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  const active =
    param === "all"
      ? "all"
      : categories.find(
          (category) => category === param || slug(category) === param,
        ) || param;
  const mainCategory = findCourseCategory(active);
  const categoryResource = useAcademyResource(
    active === "all" || mainCategory
      ? null
      : API_ENDPOINTS.COURSES.GET_BY_CATEGORY(active),
  );
  const courses = useMemo(() => {
    const list = normalizeCourses(
      active === "all" || mainCategory ? rawCourses : categoryResource.data,
    );
    return mainCategory
      ? list.filter((course) => courseInCategory(course, mainCategory))
      : list;
  }, [active, mainCategory, rawCourses, categoryResource.data]);
  const query = params.get("q") || "";
  const [page, setPage] = useState(1);
  const filtered = courses.filter((course) =>
    (course.title + " " + course.description + " " + course.category)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / 9));
  useEffect(() => setPage(1), [active, query]);
  useEffect(() => {
    if (location.state?.scrollToCourses) scrollToSection(sectionRef.current);
  }, [location.key]);
  const isLoading =
    active === "all" || mainCategory ? (resourceLoading.courses ?? true) : categoryResource.loading;
  const loadError =
    active === "all" || mainCategory
      ? resourceErrors?.courses || (!courses.length && error)
      : categoryResource.error;
  const changeCategory = (category) => {
    navigate(
      categoryHref(category === "all" ? "" : category) +
        (query ? "?q=" + encodeURIComponent(query) : ""),
      { state: { scrollToCourses: true } },
    );
  };
  const changeQuery = (value) => {
    const next = new URLSearchParams(params);
    value ? next.set("q", value) : next.delete("q");
    setParams(next, { replace: true });
  };
  return (
    <PageFrame
      title={
        active === "all"
          ? "Fashion Design, Beauty & IT Courses in Kerala"
          : active + " in Kerala"
      }
      description={
        active === "all"
          ? "Explore Fashion Design, Beauty and IT courses at OWEOC in Wandoor, Kerala."
          : "Explore " +
            active +
            " programmes at OWEOC in Wandoor, Kerala. Review course details and enquire about available online and offline learning options."
      }
    >
      <PageHero
        eyebrow="MAKE YOUR NEXT MOVE"
        title={
          <>
            Find a course.
            <br />
            <span className="ow-blue">Find your direction.</span>
          </>
        }
        description="Start with what interests you. Explore programmes that bring your creativity and career ambitions into focus."
        breadcrumbs={[{ label: "Courses" }]}
        icon="book"
      />
      <section
        className="ow-section ow-catalogue"
        ref={sectionRef}
        id="courses-section"
      >
        <div className="ow-container">
          <div className="ow-catalogue-toolbar">
            <div>
              <p className="ow-eyebrow">EXPLORE THE POSSIBILITIES</p>
              <h2>
                {active === "all"
                  ? "All programmes"
                  : mainCategory?.title || active}
              </h2>
            </div>
            <label className="ow-search">
              <span className="ow-visually-hidden">Search courses</span>
              <Icon name="book" size={19} />
              <input
                type="search"
                value={query}
                onChange={(event) => changeQuery(event.target.value)}
                placeholder="Find your programme…"
              />
            </label>
          </div>
          <div
            className="ow-course-filters"
            role="group"
            aria-label="Course categories"
          >
            {["all", ...COURSE_CATEGORIES.map((category) => category.name)].map(
              (category) => (
                <button
                  key={category}
                  aria-pressed={
                    active === category || mainCategory?.name === category
                  }
                  className={
                    active === category || mainCategory?.name === category
                      ? "is-selected"
                      : ""
                  }
                  onClick={() => changeCategory(category)}
                >
                  {category === "all" ? "All programmes" : category}
                </button>
              ),
            )}
          </div>
          {(active === "all" || mainCategory) && (
            <CertificationHighlights category={mainCategory} />
          )}
          {!isLoading && !loadError && (
            <p className="ow-results-count" role="status">
              {filtered.length} programme{filtered.length === 1 ? "" : "s"}
              {query ? " matching “" + query + "”" : " to explore"}
            </p>
          )}
          <ContentState
            loading={isLoading}
            error={loadError}
            onRetry={
              active === "all" || mainCategory
                ? refetch
                : categoryResource.retry
            }
            empty={!filtered.length}
            title={
              query
                ? "Try a different search."
                : "More possibilities are on the way."
            }
          >
            {filtered.length ? (
              <>
                <div className="ow-course-grid">
                  {filtered
                    .slice(
                      (Math.min(page, pages) - 1) * 9,
                      Math.min(page, pages) * 9,
                    )
                    .map((course) => (
                      <CourseTile key={course.id} course={course} />
                    ))}
                </div>
                <Pagination
                  page={Math.min(page, pages)}
                  count={pages}
                  onChange={(value) => {
                    setPage(value);
                    scrollToSection(sectionRef.current);
                  }}
                />
              </>
            ) : undefined}
          </ContentState>
        </div>
      </section>
      <AdmissionsBanner />
    </PageFrame>
  );
}
