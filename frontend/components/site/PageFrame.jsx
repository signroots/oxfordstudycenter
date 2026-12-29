import React from "react";
import { Link, useLocation } from "react-router-dom";
import SiteSeo from "./SiteSeo";
import { useAcademyData } from "../../context/AcademyContext";
import { getPrimaryDisplayContact } from "../../utils/academyUtils";
import { categoryName, itemsFrom } from "../../utils/landingData.mjs";
import { schoolsFor } from "../../utils/academyBrand.mjs";
import { Icon, LandingHeader, LandingFooter } from "../landing/LandingUI";

export function SiteFooter() {
  const { allData, categories } = useAcademyData();
  const { pathname } = useLocation();
  const { phone, email } = getPrimaryDisplayContact(allData);
  return (
    <>
      <LandingFooter
        allData={allData}
        schools={schoolsFor(itemsFrom(categories).map(categoryName))}
        phone={phone}
        email={email}
      />
      {pathname !== "/contact" && (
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
      )}
    </>
  );
}
export function PageFrame({
  title,
  description,
  image,
  noindex,
  course,
  organization,
  children,
}) {
  return (
    <>
      <SiteSeo
        title={title}
        description={description}
        image={image}
        noindex={noindex}
        course={course}
        organization={organization}
      />
      <a className="ow-skip-link" href="#ow-main">
        Skip to content
      </a>
      <LandingHeader />
      <main id="ow-main" tabIndex={-1} className="ow-page-main">
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
export function Breadcrumbs({ items = [] }) {
  return (
    <nav className="ow-breadcrumbs" aria-label="Breadcrumb">
      <Link to="/">Home</Link>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <span aria-hidden="true">/</span>
          {item.to ? (
            <Link to={item.to}>{item.label}</Link>
          ) : (
            <span aria-current="page">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
export function PageHero({
  eyebrow = "LEARN. CREATE. INSPIRE.",
  title,
  description,
  breadcrumbs,
  children,
  icon = "sparkle",
}) {
  return (
    <section className="ow-page-hero">
      <div className="ow-container">
        <Breadcrumbs
          items={
            breadcrumbs || [
              { label: typeof title === "string" ? title : "Explore OWEOC" },
            ]
          }
        />
        <div className="ow-page-hero-content">
          <div>
            <p className="ow-eyebrow">{eyebrow}</p>
            <h1>{title}</h1>
            {description && <p className="ow-page-intro">{description}</p>}
            {children}
          </div>
          <div className="ow-page-emblem" aria-hidden="true">
            <Icon name={icon} size={68} />
            <span>OWEOC</span>
          </div>
        </div>
      </div>
    </section>
  );
}
export function ContentState({
  loading,
  error,
  empty,
  onRetry,
  title = "Nothing to show just yet.",
  children,
}) {
  if (loading)
    return (
      <div className="ow-status ow-page-status" role="status">
        <span className="ow-loading-dot" />
        <h2>Finding your next inspiration…</h2>
        <p>Loading the latest from OWEOC.</p>
      </div>
    );
  if (error)
    return (
      <div className="ow-status ow-page-status" role="alert">
        <Icon name="book" size={34} />
        <h2>Let’s try that again.</h2>
        <p>{error}</p>
        <div className="ow-actions">
          {onRetry && (
            <button className="ow-button" onClick={onRetry}>
              Try again <Icon size={18} />
            </button>
          )}
          <Link className="ow-button ow-button-outline" to="/contact">
            Contact our team
          </Link>
        </div>
      </div>
    );
  if (empty)
    return (
      <div className="ow-status ow-page-status">
        <Icon name="sparkle" size={34} />
        <h2>{title}</h2>
        <div className="ow-state-description">
          {children || (
            <p>
              New content will appear here when it is available. Connect with
              our team if you’d like to know more.
            </p>
          )}
        </div>
        <Link className="ow-text-link" to="/contact">
          Talk to OWEOC <Icon name="diagonal" size={18} />
        </Link>
      </div>
    );
  return children;
}
export function AdmissionsBanner() {
  return (
    <section className="ow-admissions">
      <div className="ow-container">
        <div className="ow-admissions-inner">
          <div className="ow-admissions-orbit" aria-hidden="true" />
          <div>
            <p className="ow-eyebrow">YOUR NEXT CHAPTER</p>
            <h2>
              A little curiosity.
              <br />A world of possibility.
            </h2>
            <p>Find your programme. Ask your questions. Take your next step.</p>
            <div className="ow-actions">
              <Link className="ow-button ow-button-white" to="/courses">
                Explore Courses <Icon size={18} />
              </Link>
              <Link className="ow-button ow-button-glass" to="/contact">
                Enquire Now <Icon name="diagonal" size={18} />
              </Link>
            </div>
          </div>
          <div className="ow-admissions-note">
            <Icon name="sparkle" size={50} />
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
  );
}
export function Pagination({ page, count, onChange }) {
  if (count <= 1) return null;
  return (
    <nav className="ow-pagination" aria-label="Pagination">
      <button
        className="ow-icon-button"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <Icon style={{ transform: "rotate(180deg)" }} />
      </button>
      <span aria-live="polite">
        Page {page} of {count}
      </span>
      <button
        className="ow-icon-button"
        disabled={page === count}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <Icon />
      </button>
    </nav>
  );
}
export function RichText({ content }) {
  // Display text safely; published documents may include basic formatting.
  // Parse a small allowlist instead of injecting untrusted HTML.
  const text = typeof content === "string" ? content : "";
  if (!text.trim()) return null;
  if (!/<[a-z][\s\S]*>/i.test(text))
    return (
      <div className="ow-rich-text">
        {text
          .split(/\n\s*\n/)
          .filter(Boolean)
          .map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
      </div>
    );
  const document = new DOMParser().parseFromString(text, "text/html");
  const render = (node, key) => {
    if (node.nodeType === 3) return node.textContent;
    if (
      node.nodeType !== 1 ||
      ["SCRIPT", "STYLE", "IFRAME", "OBJECT", "FORM", "INPUT"].includes(
        node.tagName,
      )
    )
      return null;
    const tag = node.tagName.toLowerCase();
    const children = [...node.childNodes].map((child, index) =>
      render(child, index),
    );
    if (tag === "a") {
      const href = node.getAttribute("href") || "";
      if (!/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(href))
        return <span key={key}>{children}</span>;
      return (
        <a key={key} href={href} rel="noopener noreferrer">
          {children}
        </a>
      );
    }
    if (
      [
        "p",
        "h2",
        "h3",
        "h4",
        "ul",
        "ol",
        "li",
        "strong",
        "em",
        "b",
        "i",
        "br",
        "blockquote",
      ].includes(tag)
    )
      return React.createElement(
        tag,
        { key },
        tag === "br" ? undefined : children,
      );
    return <React.Fragment key={key}>{children}</React.Fragment>;
  };
  return (
    <div className="ow-rich-text">
      {[...document.body.childNodes].map((node, index) => render(node, index))}
    </div>
  );
}
