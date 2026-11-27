import React from "react";
import { Link } from "react-router-dom";
import { PageFrame, PageHero } from "../components/site/PageFrame";
import { Icon } from "../components/landing/LandingUI";
export default function NotFound() {
  return (
    <PageFrame title="Page Not Found" noindex>
      <PageHero
        eyebrow="A SMALL DETOUR"
        title={
          <>
            Let’s find your
            <br />
            <span className="ow-blue">way back.</span>
          </>
        }
        description="This page couldn’t be found. There are still plenty of possibilities to explore."
        breadcrumbs={[{ label: "Page not found" }]}
        icon="book"
      />
      <section className="ow-section">
        <div className="ow-container">
          <div className="ow-not-found">
            <span>404</span>
            <h2>Your next chapter is still waiting.</h2>
            <div className="ow-actions">
              <Link className="ow-button" to="/">
                Back to Home <Icon size={18} />
              </Link>
              <Link className="ow-button ow-button-outline" to="/courses">
                Explore Courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
