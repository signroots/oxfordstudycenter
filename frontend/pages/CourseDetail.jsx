import React, { useCallback, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API_ENDPOINTS from "../config/endpoints";
import { useAcademyResource } from "../hooks/useAcademyResource";
import { normalizeCourses, categoryHref } from "../utils/landingData.mjs";
import {
  PageFrame,
  PageHero,
  Breadcrumbs,
  ContentState,
  RichText,
  AdmissionsBanner,
} from "../components/site/PageFrame";
import {
  DemoDialog,
  Icon,
  Media,
  FashionSketch,
} from "../components/landing/LandingUI";
import { coursePlaceholder } from "../utils/courseImages";
import EnrollmentPopup from "../components/EnrollmentPopup";
import CourseFeeEnquiry from "../components/CourseFeeEnquiry";

export default function CourseDetail() {
  const { courseId } = useParams();
  const { data, loading, error, missing, retry } = useAcademyResource(
    API_ENDPOINTS.COURSES.GET_DETAILS(encodeURIComponent(courseId)),
  );
  const course = useMemo(
    () => normalizeCourses(data ? [{ ...data, _id: data._id || courseId }] : [])[0],
    [data, courseId],
  );
  const unpricedModes = course?.modes.filter(mode =>
    ['online', 'offline'].includes(mode) && !(course[mode + 'Amount'] > 0),
  ) || [];
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const [feeEnquiryOpen, setFeeEnquiryOpen] = useState(false);
  const closeFeeEnquiry = useCallback(() => setFeeEnquiryOpen(false), []);
  return (
    <PageFrame
      title={course ? course.title + " in Kerala" : "Course details"}
      description={
        course?.description ||
        (course
          ? "Explore " +
            course.title +
            " at OWEOC in Wandoor, Kerala. Contact our team for programme details and admissions."
          : undefined)
      }
      image={course?.image}
      course={course}
      noindex={missing}
    >
      {course ? (
        <>
          <section className="ow-course-detail-hero">
            <div className="ow-container">
              <Breadcrumbs
                items={[
                  { label: "Courses", to: "/courses" },
                  { label: course.title },
                ]}
              />
              <div className="ow-course-detail-grid">
                <div className="ow-course-detail-copy">
                  <Link
                    className="ow-eyebrow"
                    to={categoryHref(course.category)}
                  >
                    {course.category || "AN OWEOC PROGRAMME"}
                  </Link>
                  <h1>{course.title}</h1>
                  <p>
                    Explore your next chapter with OWEOC. Review the programme
                    details and connect with our team to learn more.
                  </p>
                  <div className="ow-course-facts">
                    {course.duration && (
                      <div>
                        <Icon name="clock" />
                        <span>
                          Duration<strong>{course.duration}</strong>
                        </span>
                      </div>
                    )}
                    {course.studyMode && (
                      <div>
                        <Icon name="laptop" />
                        <span>
                          Learning mode<strong>{course.studyMode}</strong>
                        </span>
                      </div>
                    )}
                    {['online', 'offline'].map((mode) => {
                      const amount = course[mode + 'Amount'];
                      return course.modes.includes(mode) && amount > 0 ? (
                        <div key={mode}>
                          <span>
                            {mode === 'online' ? 'Online fee' : 'Offline fee'}
                            <strong>₹{amount.toLocaleString('en-IN')}</strong>
                          </span>
                        </div>
                      ) : null;
                    })}
                    {unpricedModes.length > 0 && (
                      <div>
                        <span>
                          {unpricedModes.map(mode => mode === 'online' ? 'Online' : 'Offline').join(' / ')} fee
                          <button type="button" className="ow-fee-contact" onClick={() => setFeeEnquiryOpen(true)}>Get fee details</button>
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="ow-actions">
                    <button className="ow-button" onClick={() => setOpen(true)}>
                      Enroll Now <Icon size={19} />
                    </button>
                    <Link className="ow-button ow-button-outline" to="/contact">
                      Ask about this course <Icon name="diagonal" size={18} />
                    </Link>
                  </div>
                </div>
                <div className="ow-course-detail-image">
                  <Media
                    src={course.image}
                    alt={course.title}
                    eager
                    fallback={
                      coursePlaceholder(course) ? (
                        <img
                          className="ow-course-placeholder"
                          src={coursePlaceholder(course)}
                          alt=""
                        />
                      ) : (
                        <FashionSketch />
                      )
                    }
                  />
                  <div>
                    <span>YOUR IDEAS. YOUR POSSIBILITIES.</span>
                    <strong>Make your next move.</strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
          <section className="ow-section">
            <div className="ow-container ow-reading-layout">
              <article>
                <p className="ow-eyebrow">THE PROGRAMME</p>
                <h2>Get to know your course.</h2>
                {course.description ? (
                  <RichText content={course.description} />
                ) : (
                  <p className="ow-muted">
                    Our team can help you with the syllabus, entry requirements,
                    fees, and current availability.
                  </p>
                )}
              </article>
              <aside className="ow-info-card">
                <span className="ow-square-icon">
                  <Icon name="people" />
                </span>
                <h2>A question is a good beginning.</h2>
                <p>
                  Ask our team about the syllabus, eligibility, fees, and the
                  next available batch.
                </p>
                <Link className="ow-button" to="/contact">
                  Talk to OWEOC <Icon name="diagonal" size={18} />
                </Link>
                <Link className="ow-text-link" to="/courses">
                  Explore more courses <Icon size={18} />
                </Link>
              </aside>
            </div>
          </section>
        </>
      ) : (
        <>
          <PageHero
            title="Your next programme."
            description="Explore the details and discover what’s possible."
            breadcrumbs={[
              { label: "Courses", to: "/courses" },
              { label: "Course details" },
            ]}
            icon="book"
          />
          <section className="ow-section">
            <div className="ow-container">
              <ContentState
                loading={loading}
                error={error}
                onRetry={retry}
                empty={missing || !course}
                title="This course isn’t available."
              >
                <p>Explore our current programmes or ask our team for help.</p>
              </ContentState>
              <Link className="ow-text-link" to="/courses">
                Back to all courses <Icon size={18} />
              </Link>
            </div>
          </section>
        </>
      )}
      <AdmissionsBanner />
      {feeEnquiryOpen && (
        <DemoDialog onClose={closeFeeEnquiry} label={"Enquire about fees for " + course.title}>
          <CourseFeeEnquiry courseId={course.id} courseTitle={course.title} onClose={closeFeeEnquiry} />
        </DemoDialog>
      )}
      {open && (
        <DemoDialog onClose={close} label={"Enroll in " + course.title}>
          <EnrollmentPopup
            courseId={course.id}
            courseTitle={course.title}
            onClose={close}
          />
        </DemoDialog>
      )}
    </PageFrame>
  );
}
