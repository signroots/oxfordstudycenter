import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link } from "react-router-dom";
import SiteSeo from "../components/site/SiteSeo";
import { useAcademyData } from "../context/AcademyContext";
import { getPrimaryDisplayContact } from "../utils/academyUtils";
import {
  categoryHref,
  imageSource,
  itemsFrom,
  normalizeCourses,
  normalizeGallery,
  textValue,
} from "../utils/landingData.mjs";
import {
  DemoDialog,
  Icon,
  LandingFooter,
  LandingHeader,
  Media,
  SectionHeading,
} from "../components/landing/LandingUI";
import LandingStories from "../components/landing/LandingStories";
import AcademyStats from "../components/landing/AcademyStats";
import EventAnnouncement from "../components/landing/EventAnnouncement";
import CourseTile from "../components/site/CourseTile";
import CertificationHighlights from "../components/site/CertificationHighlights";
import fashionWorkspace from "../assets/fashion-workspace.png";
import {
  COURSE_CATEGORIES,
  courseInCategory,
} from "../utils/courseCategories.mjs";
import { categoryPlaceholder } from "../utils/courseImages";
import "../styles/academy-landing.css";

const ApplyForDemoPopup = lazy(() => import("../components/ApplyForDemoPopup"));

const BENEFITS = [
  [
    "scissors",
    "Learn through making",
    "Bring ideas to life through creative practice, from the first sketch to the finishing details.",
  ],
  [
    "people",
    "A place to find your direction",
    "Connect with instructors and explore a programme that fits your interests and ambitions.",
  ],
  [
    "laptop",
    "Choose how you learn",
    "Explore online and offline programmes. Check individual course details for available modes.",
  ],
  [
    "sparkle",
    "Room for your creativity",
    "Develop your own perspective across fashion, beauty, and career-focused skills.",
  ],
];
const STEPS = [
  ["Explore courses", "Start with what interests you."],
  ["Choose your programme", "Find a path that feels like you."],
  ["Review the details", "Check the mode and requirements."],
  ["Submit your application", "Apply from your course page."],
  [
    "Begin your journey",
    "Our team verifies your application and guides your next steps.",
  ],
];

export default function AcademyHome() {
  const {
    courses: rawCourses,
    heroData,
    gallery,
    allData,
    loading,
    error: generalError,
    resourceErrors,
    refetch,
  } = useAcademyData();
  const error = resourceErrors?.courses || generalError;
  const courses = useMemo(() => normalizeCourses(rawCourses), [rawCourses]);
  const galleryItems = useMemo(() => normalizeGallery(gallery), [gallery]);
  const schools = useMemo(
    () =>
      COURSE_CATEGORIES.map((school) => ({
        ...school,
        category: school.name,
        shortTitle: school.title,
      })),
    [],
  );
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [demoOpen, setDemoOpen] = useState(false);
  const closeDemo = useCallback(() => setDemoOpen(false), []);
  const { phone, email } = getPrimaryDisplayContact(allData);
  const heroes = itemsFrom(heroData);
  const heroImage =
    imageSource(heroes[0]?.image) || galleryItems[0]?.image || "";
  const heroAlt =
    textValue(heroes[0]?.title) ||
    galleryItems[0]?.title ||
    "A glimpse of OWEOC";
  const detailPhoto = galleryItems.find((item) => item.image !== heroImage);
  const whyPhoto = galleryItems[1] || galleryItems[0];
  const filteredCourses =
    selectedCategory === "all"
      ? courses
      : courses.filter((course) =>
          courseInCategory(
            course,
            COURSE_CATEGORIES.find(
              (category) => category.name === selectedCategory,
            ),
          ),
        );

  useEffect(() => {
    document.body.classList.add("oweoc-home-active");
    return () => document.body.classList.remove("oweoc-home-active");
  }, []);
  useEffect(() => {
    if (
      selectedCategory !== "all" &&
      !COURSE_CATEGORIES.some((category) => category.name === selectedCategory)
    )
      setSelectedCategory("all");
  }, [selectedCategory]);

  return (
    <div className="oweoc-home">
      <SiteSeo />
      <EventAnnouncement />
      <a className="ow-skip-link" href="#ow-main">
        Skip to content
      </a>
      <LandingHeader />
      <main id="ow-main">
        <section className="ow-hero" id="home" aria-labelledby="ow-hero-title">
          <div className="ow-container ow-hero-grid">
            <div className="ow-hero-copy">
              <p className="ow-eyebrow">
                <span className="ow-eyebrow-line" />A LITTLE PASSION. A NEW
                POSSIBILITY.
              </p>
              <h1 id="ow-hero-title">
                Turn Your
                <br />
                Passion Into
                <br />
                <span>A Profession.</span>
                <svg viewBox="0 0 450 16" aria-hidden="true">
                  <path d="M4 11Q210-5 445 7" />
                </svg>
              </h1>
              <p className="ow-hero-description">
                Empowering women through creative learning in Wandoor and Kalikavu, Kerala.
                Explore Fashion Design, Beauty, and IT programmes that help you
                take your next step.
              </p>
              <div className="ow-actions">
                <a className="ow-button" href="#courses">
                  Explore Our Courses <Icon size={19} />
                </a>
                <Link className="ow-button ow-button-outline" to="/contact">
                  Enquire Now <Icon name="diagonal" size={18} />
                </Link>
              </div>
              <div className="ow-hero-footnote">
                <span className="ow-mini-icon">
                  <Icon name="sparkle" size={20} />
                </span>
                <p>
                  Learn. Create. Inspire.
                  <span>Your next chapter starts with you.</span>
                </p>
              </div>
            </div>
            <div className="ow-hero-visual">
              <div className="ow-hero-orbit" aria-hidden="true" />
              <div className="ow-hero-photo">
                <Media
                  src={heroImage}
                  alt={heroAlt}
                  eager
                  fallback={
                    <img
                      src={fashionWorkspace}
                      alt="Illustration of a fashion design workspace"
                    />
                  }
                />
                {heroImage && (
                  <div className="ow-photo-caption">
                    <span>THE OWEOC EXPERIENCE</span>
                    <strong>
                      Make room for
                      <br />
                      your imagination.
                    </strong>
                  </div>
                )}
              </div>
              <div className="ow-hero-sticker">
                <Icon name="sparkle" size={28} />
                <span>
                  Made for
                  <br />
                  <strong>your next chapter.</strong>
                </span>
              </div>
              <div className="ow-hero-detail">
                {detailPhoto ? (
                  <Media
                    src={detailPhoto.image}
                    alt={detailPhoto.title || "OWEOC gallery"}
                  />
                ) : (
                  <div className="ow-detail-art">
                    <Icon name="scissors" size={44} />
                    <span>
                      Ideas into
                      <br />
                      <strong>possibilities.</strong>
                    </span>
                  </div>
                )}
              </div>
              <div className="ow-hero-label">
                <span className="ow-label-dot" />
                CREATIVITY STARTS HERE
                <Icon name="diagonal" size={18} />
              </div>
              <span className="ow-hero-spark" aria-hidden="true">
                ✳
              </span>
            </div>
          </div>
          <div className="ow-container">
            <div className="ow-trust-strip">
              <div>
                <Icon name="scissors" />
                <span>
                  Creative & practical<strong>Skills worth exploring</strong>
                </span>
              </div>
              <div>
                <Icon name="laptop" />
                <span>
                  Online & offline<strong>Find your way to learn</strong>
                </span>
              </div>
              <div>
                <Icon name="book" />
                <span>
                  Career-focused programmes
                  <strong>Learning with direction</strong>
                </span>
              </div>
              <div>
                <Icon name="people" />
                <span>
                  A community of learners<strong>Grow with OWEOC</strong>
                </span>
              </div>
            </div>
          </div>
        </section>

        <AcademyStats />

        <section
          className="ow-section ow-schools"
          id="schools"
          aria-labelledby="ow-schools-title"
        >
          <div className="ow-container">
            <SectionHeading
              eyebrow="THREE CATEGORIES. YOUR OWN DIRECTION."
              title={
                <span id="ow-schools-title">
                  Find what
                  <br className="ow-mobile-break" /> moves you.
                </span>
              }
              description="Different interests. New possibilities. A place to begin."
            />
            <div className="ow-school-grid">
              {schools.map((school, index) => (
                <Link
                  key={school.key}
                  to={categoryHref(school.category)}
                  state={{ scrollToCourses: true }}
                  className="ow-school-card"
                >
                  <img
                    className="ow-school-placeholder"
                    src={categoryPlaceholder(school.key)}
                    alt=""
                    loading="lazy"
                  />
                  <span className="ow-school-number">0{index + 1}</span>
                  <div className="ow-school-content">
                    <span className="ow-school-icon">
                      <Icon name={school.icon} size={28} />
                    </span>
                    <h3>{school.title}</h3>
                    <p>{school.description}</p>
                    <div className="ow-certification-badges ow-school-badges">{school.certificationBadges.map(badge => <span key={badge}>{badge}</span>)}</div>
                    <span className="ow-school-link">
                      Explore courses <Icon name="diagonal" size={21} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section
          className="ow-section ow-courses"
          id="courses"
          aria-labelledby="ow-courses-title"
        >
          <div className="ow-container">
            <SectionHeading
              eyebrow="LEARN SOMETHING THAT’S YOU"
              title={
                <span id="ow-courses-title">
                  Small beginnings.
                  <br />
                  <span className="ow-blue">Brighter possibilities.</span>
                </span>
              }
              description="Explore our programmes and find the one that fits your ambition."
            >
              <Link className="ow-text-link" to="/courses">
                View All Courses <Icon name="diagonal" size={20} />
              </Link>
            </SectionHeading>
            <CertificationHighlights category={COURSE_CATEGORIES.find(category => category.name === selectedCategory)} />
            {
              <div
                className="ow-course-filters"
                role="group"
                aria-label="Filter featured courses by category"
              >
                {[
                  "all",
                  ...COURSE_CATEGORIES.map((category) => category.name),
                ].map((category) => (
                  <button
                    key={category}
                    aria-pressed={selectedCategory === category}
                    onClick={() => setSelectedCategory(category)}
                    className={
                      selectedCategory === category ? "is-selected" : ""
                    }
                  >
                    {category === "all" ? "Main programmes" : category}
                  </button>
                ))}
              </div>
            }
            {selectedCategory === "all" ? (
              <div className="ow-course-grid" aria-label="Main programmes">
                {COURSE_CATEGORIES.map((programme) => (
                  <article className="ow-course-card" key={programme.key}>
                    <Link className="ow-course-image-link" to={categoryHref(programme.name)} state={{ scrollToCourses: true }} tabIndex={-1} aria-hidden="true">
                      <img className="ow-course-image" src={categoryPlaceholder(programme.key)} alt="" loading="lazy" />
                    </Link>
                    <div className="ow-course-body">
                      <p className="ow-course-category">{programme.name}</p>
                      <h3><Link to={categoryHref(programme.name)} state={{ scrollToCourses: true }}>{programme.title}</Link></h3>
                      <p className="ow-course-description">{programme.description}</p>
                      <div className="ow-certification-badges">{programme.certificationBadges.map(badge => <span key={badge}>{badge}</span>)}</div>
                      <div className="ow-course-bottom"><span>Explore the programme</span><Link to={categoryHref(programme.name)} state={{ scrollToCourses: true }} aria-label={'Explore ' + programme.title}>Explore <Icon size={17} /></Link></div>
                    </div>
                  </article>
                ))}
              </div>
            ) : loading ? (
              <div
                className="ow-course-grid ow-skeletons"
                role="status"
                aria-label="Loading courses"
              >
                {[1, 2, 3].map((n) => (
                  <div className="ow-skeleton-card" key={n}>
                    <div />
                    <span />
                    <span />
                  </div>
                ))}
              </div>
            ) : error && !courses.length ? (
              <div className="ow-status">
                <Icon name="book" size={32} />
                <h3>Let’s find your next step.</h3>
                <p>
                  We couldn’t load the course list. Try again, or speak with our
                  team about available programmes.
                </p>
                <div className="ow-actions">
                  <button className="ow-button" onClick={refetch}>
                    Try again <Icon size={18} />
                  </button>
                  <Link className="ow-button ow-button-outline" to="/contact">
                    Contact our team
                  </Link>
                </div>
              </div>
            ) : filteredCourses.length ? (
              <div className="ow-course-grid" aria-live="polite">
                {filteredCourses.slice(0, 6).map((course) => (
                  <CourseTile key={course.id} course={course} />
                ))}
              </div>
            ) : (
              <div className="ow-status" role="status">
                <h3>Find the programme for you.</h3>
                <p>
                  {selectedCategory === "all"
                    ? "Connect with our team for current programme availability."
                    : "There are no courses in this category right now. Explore another category or ask our team."}
                </p>
                <Link className="ow-text-link" to="/contact">
                  Talk to OWEOC <Icon size={18} />
                </Link>
              </div>
            )}
            <div className="ow-course-help">
              <span>Not sure where to start? We’re here to help.</span>
              <Link to="/contact">
                Find your direction <Icon name="diagonal" size={17} />
              </Link>
              {courses.length > 0 && (
                <button onClick={() => setDemoOpen(true)}>
                  Apply for a demo <Icon name="diagonal" size={17} />
                </button>
              )}
            </div>
          </div>
        </section>

        <section
          className="ow-section ow-why"
          id="why-oweoc"
          aria-labelledby="ow-why-title"
        >
          <div className="ow-container ow-why-grid">
            <div className="ow-why-art" data-reveal>
              {whyPhoto ? (
                <Media
                  src={whyPhoto.image}
                  alt={whyPhoto.title || "Life at OWEOC"}
                />
              ) : (
                <div className="ow-why-typography">
                  <span>IT STARTS WITH YOU.</span>
                  <strong>
                    Learn.
                    <br />
                    Create.
                    <br />
                    <em>Inspire.</em>
                  </strong>
                  <Icon name="sparkle" size={80} />
                </div>
              )}
              <div className="ow-why-caption">
                <Icon name="scissors" size={30} />
                <p>
                  A space for your ideas.
                  <strong>A place for your future.</strong>
                </p>
              </div>
            </div>
            <div>
              <SectionHeading
                eyebrow="THE OWEOC DIFFERENCE"
                title={
                  <span id="ow-why-title">
                    Where passion
                    <br />
                    meets opportunity.
                  </span>
                }
                description="Learning is personal. Your curiosity, your creativity, and your ambitions belong here."
              />
              <div className="ow-benefits">
                {BENEFITS.map(([icon, title, description]) => (
                  <div className="ow-benefit" key={title}>
                    <span>
                      <Icon name={icon} />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link className="ow-text-link" to="/about">
                Get to know OWEOC <Icon name="diagonal" size={20} />
              </Link>
            </div>
          </div>
        </section>

        <section
          className="ow-section ow-showcase"
          id="showcase"
          aria-labelledby="ow-showcase-title"
        >
          <div className="ow-container">
            <SectionHeading
              eyebrow="CREATIVITY, OUT IN THE WORLD"
              title={
                <span id="ow-showcase-title">
                  Made with passion.
                  <br />
                  Designed for the future.
                </span>
              }
              description="A closer look at the moments, people, and creative work that make up life at OWEOC."
            >
              <Link className="ow-text-link" to="/events-gallery?tab=gallery">
                Step into our gallery <Icon name="diagonal" size={20} />
              </Link>
            </SectionHeading>
            {galleryItems.length ? (
              <div className="ow-showcase-grid">
                {galleryItems.slice(0, 5).map((item, index) => (
                  <Link
                    key={item.key}
                    to={
                      item.id
                        ? "/gallery/" + encodeURIComponent(item.id)
                        : "/events-gallery?tab=gallery"
                    }
                    className={"ow-showcase-item ow-showcase-item-" + index}
                  >
                    <Media
                      src={item.image}
                      alt={item.title || "From the OWEOC gallery"}
                    />
                    <span>
                      <span>
                        <small>OWEOC GALLERY</small>
                        <strong>{item.title || "A moment at OWEOC"}</strong>
                      </span>
                      <Icon name="diagonal" />
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="ow-gallery-empty">
                <span className="ow-gallery-outline" aria-hidden="true">
                  <Icon name="scissors" size={65} />
                </span>
                <div>
                  <p className="ow-eyebrow">LIFE AT OWEOC</p>
                  <h3>
                    There’s a story behind
                    <br />
                    every creation.
                  </h3>
                  <p>
                    {loading
                      ? "Loading moments from our community…"
                      : "Explore our gallery and events to discover more of the OWEOC experience."}
                  </p>
                  <Link className="ow-text-link" to="/events-gallery">
                    Explore gallery & events <Icon name="diagonal" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        <LandingStories />

        <section
          className="ow-section ow-journey"
          aria-labelledby="ow-journey-title"
        >
          <div className="ow-container">
            <SectionHeading
              eyebrow="YOUR NEXT CHAPTER, STEP BY STEP"
              title={
                <span id="ow-journey-title">
                  A simple start to
                  <br className="ow-mobile-break" /> something new.
                </span>
              }
              description="From finding your interest to beginning your learning journey."
            />
            <ol className="ow-steps">
              {STEPS.map(([title, description], index) => (
                <li key={title}>
                  <span className="ow-step-number">0{index + 1}</span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          className="ow-admissions"
          aria-labelledby="ow-admissions-title"
        >
          <div className="ow-container">
            <div className="ow-admissions-inner" data-reveal>
              <div className="ow-admissions-orbit" aria-hidden="true" />
              <div>
                <p className="ow-eyebrow">THE NEXT MOVE IS YOURS.</p>
                <h2 id="ow-admissions-title">
                  Your creative future
                  <br />
                  starts here.
                </h2>
                <p>
                  Bring your curiosity. We’ll help you explore the
                  possibilities.
                  <br />
                  Let’s find your next step, together.
                </p>
                <div className="ow-actions">
                  <Link className="ow-button ow-button-white" to="/courses">
                    Explore Courses <Icon size={19} />
                  </Link>
                  <Link className="ow-button ow-button-glass" to="/contact">
                    Enquire Now <Icon name="diagonal" size={19} />
                  </Link>
                </div>
              </div>
              <div className="ow-admissions-note">
                <Icon name="sparkle" size={52} />
                <span>
                  Learn.
                  <br />
                  Create.
                  <br />
                  Inspire.
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
      <LandingFooter
        allData={allData}
        schools={schools}
        phone={phone}
        email={email}
      />
      <div className="ow-mobile-enquiry">
        <span>
          Your next chapter
          <br />
          <strong>Let’s make it happen.</strong>
        </span>
        <Link className="ow-button" to="/contact">
          Enquire Now <Icon name="diagonal" size={17} />
        </Link>
      </div>
      {demoOpen && (
        <Suspense
          fallback={
            <div className="ow-demo-loading" role="status">
              Loading demo form…
              <button onClick={closeDemo} className="ow-text-link">
                Close
              </button>
            </div>
          }
        >
          <DemoDialog onClose={closeDemo}>
            <ApplyForDemoPopup courses={courses} onClose={closeDemo} />
          </DemoDialog>
        </Suspense>
      )}
    </div>
  );
}
