import React, {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useLocation } from "react-router-dom";
import logo from "../../assets/logo.png";
import { socialLinks, categoryHref } from "../../utils/landingData.mjs";
import { COURSE_CATEGORIES } from "../../utils/courseCategories.mjs";
import { scrollToPageTop } from "../../utils/scroll";
import { FOOTER_SOCIAL_LINKS } from "../../config/footerSocials.mjs";

const EnquiryModal = lazy(() => import("../contact/EnquiryModal"));

export function Icon({ name = "arrow", size = 24, ...props }) {
  const paths = {
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" />
      </>
    ),
    youtube: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="4" />
        <path d="m10 9 6 3-6 3Z" fill="currentColor" stroke="none" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    diagonal: (
      <>
        <path d="M6 18 18 6M6 6h12v12" />
      </>
    ),
    scissors: (
      <>
        <circle cx="6" cy="6" r="3" />
        <circle cx="6" cy="18" r="3" />
        <path d="m8 8 12 12M8 16 20 4M14 10l-3 3" />
      </>
    ),
    sparkle: (
      <>
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z" />
        <path d="m20 2 .5 1.5L22 4l-1.5.5L20 6l-.5-1.5L18 4l1.5-.5Z" />
      </>
    ),
    laptop: (
      <>
        <rect x="4" y="3" width="16" height="13" rx="2" />
        <path d="m4 16-2 4h20l-2-4M9 20h6" />
      </>
    ),
    chart: (
      <>
        <path d="M4 3v18h17M8 15v-4M13 15V8M18 15V5" />
      </>
    ),
    book: (
      <>
        <path d="M12 5v16M12 5C8 2 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-2-1-6-2-10 1Z" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="7" r="3" />
        <path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6M18 13a5 5 0 0 1 3 5v3" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    phone: (
      <path d="m7 3 3 5-2 2a14 14 0 0 0 6 6l2-2 5 3c0 3-2 5-5 4C8 19 5 16 3 8 2 5 4 3 7 3Z" />
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {paths[name] || paths.arrow}
    </svg>
  );
}

export function Brand({ footer = false }) {
  const { pathname } = useLocation();
  const handleHomeClick = (event) => {
    if (
      pathname !== "/" ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    scrollToPageTop();
  };
  return (
    <Link
      to="/"
      className="ow-brand"
      aria-label="OWEOC home"
      onClick={handleHomeClick}
    >
      <span className="ow-brand-mark">
        <img src={logo} width="2551" height="2560" alt="OWEOC" />
      </span>
      {footer && (
        <>
          <span className="ow-footer-name">
            Oxford Women Empowerment Online &amp; Offline Center
          </span>
          <span className="ow-brand-tagline">Learn. Create. Inspire.</span>
        </>
      )}
    </Link>
  );
}

export function LandingHeader() {
  const { pathname } = useLocation();
  const isCurrent = (to) => {
    const target = to.split("?")[0];
    if (target === "/") return pathname === "/";
    return (
      pathname === target ||
      pathname.startsWith(target + "/") ||
      (target === "/courses" && pathname.startsWith("/course/")) ||
      (target === "/events-gallery" && /^\/(event|gallery)\//.test(pathname))
    );
  };
  const [open, setOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const closeEnquiry = useCallback(() => setEnquiryOpen(false), []);
  const openEnquiry = () => {
    if (open) toggleRef.current?.focus();
    setOpen(false);
    setEnquiryOpen(true);
  };
  const navRef = useRef(null);
  const toggleRef = useRef(null);
  const links = [
    ["/", "Home"],
    ["/about", "About"],
    ["/courses", "Courses"],
    ["/events-gallery?tab=gallery", "Gallery"],
    ["/contact", "Contact"],
  ];
  useEffect(() => {
    setOpen(false);
    setEnquiryOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!open) return;
    const handleKey = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const handleOutside = (event) => {
      if (
        !navRef.current?.contains(event.target) &&
        !toggleRef.current?.contains(event.target)
      )
        setOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("pointerdown", handleOutside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [open]);
  return (
    <>
      <header className="ow-header">
        <div className="ow-container ow-header-inner">
          <Brand />
          <nav
            ref={navRef}
            id="ow-navigation"
            className={"ow-nav" + (open ? " is-open" : "")}
            aria-label="Main navigation"
          >
            {links.map(([to, label]) => to === "/courses" ? (
              <details className="ow-nav-courses" key={to}>
                <summary className={isCurrent(to) ? "is-active" : ""}>Courses</summary>
                <div className="ow-nav-course-menu">
                  <Link to="/courses" onClick={event => { event.currentTarget.closest('details').open = false; setOpen(false); }}>All Courses</Link>
                  {COURSE_CATEGORIES.map(category => (
                    <Link key={category.key} to={categoryHref(category.name)} onClick={event => { event.currentTarget.closest('details').open = false; setOpen(false); }}>{category.title}</Link>
                  ))}
                </div>
              </details>
            ) : (
              <Link
                key={to}
                to={to}
                className={isCurrent(to) ? "is-active" : ""}
                aria-current={isCurrent(to) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
            <button
              type="button"
              className="ow-button ow-nav-enquire"
              aria-haspopup="dialog"
              aria-expanded={enquiryOpen}
              onClick={openEnquiry}
            >
              Enquire Now <Icon name="diagonal" size={17} />
            </button>
          </nav>
          <button
            type="button"
            className="ow-button ow-header-cta"
            aria-haspopup="dialog"
            aria-expanded={enquiryOpen}
            onClick={openEnquiry}
          >
            Enquire Now <Icon name="diagonal" size={17} />
          </button>
          <button
            ref={toggleRef}
            className="ow-menu-button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="ow-navigation"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </header>
      {enquiryOpen && (
        <Suspense
          fallback={
            <div className="ow-enquiry-loading" role="status">
              Opening enquiry form…
            </div>
          }
        >
          <EnquiryModal onClose={closeEnquiry} />
        </Suspense>
      )}
    </>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  children,
  light = false,
}) {
  return (
    <div
      className={"ow-section-heading" + (light ? " ow-heading-light" : "")}
      data-reveal
    >
      <div>
        <p className="ow-eyebrow">{eyebrow}</p>
        <h2>{title}</h2>
        {description && <p className="ow-section-description">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function Media({ src, alt, className = "", eager = false, fallback }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed)
    return (
      <div className={"ow-media-fallback " + className}>
        {fallback || <Icon name="scissors" size={56} />}
      </div>
    );
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

// Decorative fashion illustration, used only when genuine institution photos are unavailable.
export function FashionSketch() {
  return (
    <svg
      className="ow-fashion-sketch"
      viewBox="0 0 420 500"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M24 45h372M24 95h372M24 145h372M24 195h372M24 245h372M24 295h372M24 345h372M24 395h372M24 445h372M60 20v460M110 20v460M160 20v460M210 20v460M260 20v460M310 20v460M360 20v460"
        stroke="currentColor"
        opacity=".08"
      />
      <path
        d="M190 59c-11-22 3-42 20-42 20 0 28 20 17 38l-9 10v15l32 17 22 58-30 24-11-34-7 50 38 75 48 143c-66 33-132 33-198 0l48-143 38-75-7-50-11 34-30-24 22-58 31-17V65Z"
        fill="#E0F0FF"
        stroke="#0752AC"
        strokeWidth="2"
      />
      <path
        d="m172 97 38 41 40-41M198 195h26M160 270c30 15 69 15 102 0M198 195l-27 222M224 195l27 222M210 138v57M112 413c66 33 132 33 198 0"
        stroke="#0752AC"
        strokeWidth="1.5"
      />
      <path
        d="M182 101c-7 26 5 46 28 51 23-5 36-25 29-51M167 158l-25 66M253 158l25 66M177 433v39h-20M244 433v39h20"
        stroke="#0752AC"
        strokeWidth="2"
      />
      <path
        d="M89 97h51M89 97v319h14M85 155h8M85 195h8M85 235h8M85 275h8M85 315h8M85 355h8M85 395h8"
        stroke="#52B7F7"
        strokeWidth="1.5"
      />
      <circle cx="322" cy="111" r="26" stroke="#52B7F7" strokeDasharray="3 5" />
      <path
        d="m311 111 7 7 14-15M292 250h58M322 221v58"
        stroke="#52B7F7"
        strokeWidth="2"
      />
      <path
        d="m31 350 33 9-16 62-33-9Z"
        fill="#0752AC"
        transform="rotate(-10 40 380)"
      />
      <path
        d="m37 362 12 3M34 375l12 3M31 388l12 3M28 401l12 3"
        stroke="white"
      />
    </svg>
  );
}

export function LandingFooter({ allData, schools, phone, email }) {
  const socials = socialLinks(allData?.social_media_links);
  for (const [name, href] of Object.entries(FOOTER_SOCIAL_LINKS)) {
    if (!socials.some(([existing]) => existing.toLowerCase() === name))
      socials.push([name, href]);
  }
  return (
    <footer className="ow-footer">
      <div className="ow-container">
        <div className="ow-footer-grid">
          <div className="ow-footer-about">
            <Brand footer />
            <p>
              Empowering women through fashion designing and career-focused
              learning in Wandoor, Kerala. Learn, create, and grow with OWEOC.
            </p>
            {socials.length > 0 && (
              <div className="ow-socials">
                {socials.map(([name, href]) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      (name === "youtube"
                        ? "YouTube"
                        : name === "instagram"
                          ? "Instagram"
                          : name) + " (opens in a new tab)"
                    }
                    title={
                      href === "https://www.instagram.com/" ||
                      href === "https://www.youtube.com/"
                        ? "Temporary link — official account URL to be added"
                        : undefined
                    }
                  >
                    {["instagram", "youtube"].includes(name.toLowerCase()) && (
                      <Icon name={name.toLowerCase()} size={20} />
                    )}
                    {name === "youtube"
                      ? "YouTube"
                      : name === "instagram"
                        ? "Instagram"
                        : name}
                    <Icon name="diagonal" size={14} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div>
            <h3>Our schools</h3>
            {schools.map((school) => (
              <Link key={school.key} to={categoryHref(school.category)}>
                {school.shortTitle}
              </Link>
            ))}
            <Link
              className="ow-footer-more"
              to="/courses"
              aria-label="More courses"
            >
              More <Icon name="diagonal" size={15} />
            </Link>
          </div>
          <div>
            <h3>Explore OWEOC</h3>
            <Link to="/about">About us</Link>
            <Link to="/courses">All courses</Link>
            <Link to="/events-gallery">Gallery & events</Link>
            <Link to="/news">News & stories</Link>
            <Link to="/verification">Verification</Link>
          </div>
          <div>
            <h3>Let’s connect</h3>
            {phone && (
              <a href={"tel:" + phone.replace(/\s/g, "")}>
                <Icon name="phone" size={17} />
                {phone}
              </a>
            )}
            {email && (
              <a href={"mailto:" + email}>
                <Icon name="mail" size={17} />
                {email}
              </a>
            )}
            <Link to="/contact">
              Contact & enquiries <Icon name="diagonal" size={17} />
            </Link>
            <span className="ow-footer-location">Kerala, India</span>
          </div>
        </div>
        <div className="ow-footer-bottom">
          <span>© {new Date().getFullYear()} OWEOC. All rights reserved.</span>
          <div>
            <Link to="/privacy-and-policy">Privacy Policy</Link>
            <Link to="/terms-service">Terms of Service</Link>
            <Link to="/trust-safety">Trust & Safety</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function DemoDialog({
  children,
  onClose,
  label = "Apply for a course demo",
}) {
  const ref = useRef(null);
  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = ref.current?.querySelector(
      "button, input, select, textarea, a[href]",
    );
    first?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "Tab") {
        const targets = [
          ...ref.current.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select, textarea, a[href], [tabindex="0"]',
          ),
        ].filter((el) => el.getClientRects().length);
        const firstTarget = targets[0],
          lastTarget = targets[targets.length - 1];
        if (event.shiftKey && document.activeElement === firstTarget) {
          event.preventDefault();
          lastTarget?.focus();
        } else if (!event.shiftKey && document.activeElement === lastTarget) {
          event.preventDefault();
          firstTarget?.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previousFocus?.focus();
    };
  }, [onClose]);
  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className="ow-demo-dialog"
    >
      {children}
    </div>
  );
}
