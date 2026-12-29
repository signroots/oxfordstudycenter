import React from "react";
import { Link } from "react-router-dom";
import { PageFrame, PageHero } from "../components/site/PageFrame";
import { Icon } from "../components/landing/LandingUI";

export default function AcademyVerification() {
  return (
    <PageFrame
      title="Verification"
      description="Access the Oxford Study Center verification portal from OWEOC."
    >
      <PageHero
        eyebrow="YOUR NEXT STEP, WITH CLARITY"
        title={
          <>
            Continue your
            <br />
            <span className="ow-blue">verification.</span>
          </>
        }
        description="Use the Oxford Study Center verification portal to complete the requested verification steps."
        breadcrumbs={[{ label: "Verification" }]}
        icon="check"
      />
      <section className="ow-section">
        <div className="ow-container ow-verification-layout">
          <div className="ow-verification-card">
            <span className="ow-verification-symbol">
              <Icon name="check" size={68} />
            </span>
            <p className="ow-eyebrow">OXFORD STUDY CENTER</p>
            <h2>Open the verification portal.</h2>
            <p>
              The portal opens in a new tab. Keep this page open so you can
              return to OWEOC when you’re finished.
            </p>
            <a
              className="ow-button"
              href="https://verify.oxfordstudycenter.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open Verification Portal <Icon name="diagonal" size={18} />
            </a>
            <Link className="ow-text-link" to="/">
              Back to Home <Icon size={18} />
            </Link>
          </div>
          <div className="ow-verification-guide">
            <p className="ow-eyebrow">A SIMPLE WAY FORWARD</p>
            <h2>One step at a time.</h2>
            <ol>
              <li>
                <span>01</span>
                <div>
                  <h3>Open the portal</h3>
                  <p>Use the official verification link on this page.</p>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <h3>Follow the instructions</h3>
                  <p>Enter the information requested by the portal.</p>
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <h3>Return to OWEOC</h3>
                  <p>
                    Explore courses or contact our team for help with your next
                    step.
                  </p>
                </div>
              </li>
            </ol>
            <Link className="ow-text-link" to="/contact">
              Need help? Let’s connect <Icon name="diagonal" size={18} />
            </Link>
          </div>
        </div>
      </section>
    </PageFrame>
  );
}
