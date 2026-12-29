import React from 'react';
import { Link } from 'react-router-dom';
import { PageFrame, PageHero, AdmissionsBanner } from '../components/site/PageFrame';
import { Icon } from '../components/landing/LandingUI';
import { COURSE_CATEGORIES } from '../utils/courseCategories.mjs';
import { categoryPlaceholder } from '../utils/courseImages';
import { categoryHref } from '../utils/landingData.mjs';
import './academy-categories.css';

export default function AcademyCategories() {
  return <PageFrame title="Course Categories" description="Explore course categories at OWEOC, from fashion and cosmetology to information technology and more.">
    <PageHero eyebrow="EXPLORE YOUR OWN DIRECTION" title={<>Find what<br /><span className="ow-blue">moves you.</span></>} description="Explore our course categories and find a place to begin." breadcrumbs={[{ label: 'Courses', to: '/courses' }, { label: 'Categories' }]} icon="book" />
    <section className="ow-section ow-category-list" aria-labelledby="ow-category-list-title"><div className="ow-container">
      <div className="ow-section-heading"><div><p className="ow-eyebrow">EXPLORE THE POSSIBILITIES</p><h2 id="ow-category-list-title">Choose your direction.</h2><p className="ow-section-description">Find the subjects and skills that interest you.</p></div></div>
      <div className="ow-category-list-grid">{COURSE_CATEGORIES.map(category => <Link className="ow-category-list-card" key={category.key} to={categoryHref(category.name)} state={{ scrollToCourses: true }}>
        <img src={categoryPlaceholder(category.key)} alt="" loading="lazy" decoding="async" />
        <div className="ow-category-list-body"><span className="ow-category-list-icon"><Icon name={category.icon} size={24} /></span><h3>{category.title}</h3><p>{category.description}</p>
          {category.certificationBadges.length > 0 && <div className="ow-certification-badges">{category.certificationBadges.map(badge => <span key={badge}>{badge}</span>)}</div>}
          <span className="ow-text-link">Explore courses <Icon name="diagonal" size={19} /></span>
        </div>
      </Link>)}</div>
    </div></section><AdmissionsBanner />
  </PageFrame>;
}
