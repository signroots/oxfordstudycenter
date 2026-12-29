import React from 'react';
import { COURSE_CATEGORIES } from '../../utils/courseCategories.mjs';
import { Icon } from '../landing/LandingUI';
import CourseCredentials from './CourseCredentials';

export default function CertificationHighlights({ category }) {
  const categories = (category ? [category] : COURSE_CATEGORIES).filter(item => item.certificationBadges.length);
  if (!categories.length) return null;
  return <div className="ow-certifications" aria-label="Course category certifications and approvals">
    <div className="ow-certifications-heading"><span><Icon name="check" size={20} /></span><div><strong>Certifications &amp; approvals</strong><p>Explore the credentials offered across our course categories.</p></div></div>
    <div className="ow-certifications-grid">{categories.map(item => <div className="ow-certification-item" key={item.key}><strong>{item.title}</strong><CourseCredentials category={item} /></div>)}</div>
    <p className="ow-certifications-note">Ask our team which credentials apply to your chosen programme.</p>
  </div>;
}
