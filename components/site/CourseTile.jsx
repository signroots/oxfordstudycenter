import React from 'react';
import { Link } from 'react-router-dom';
import { Icon, Media } from '../landing/LandingUI';
import { coursePlaceholder } from '../../utils/courseImages';

export default function CourseTile({ course }) {
  return <article className="ow-course-card">
    <Link className="ow-course-image-link" to={'/course/' + encodeURIComponent(course.id)} tabIndex={-1} aria-hidden="true">
      <Media src={course.image} alt="" className="ow-course-image" fallback={coursePlaceholder(course) ? <img className="ow-course-placeholder" src={coursePlaceholder(course)} alt="" /> : <><Icon name="book" size={44} /><span>{course.category || 'OWEOC programme'}</span></>} />
      {course.studyMode && <span className="ow-mode"><span />{course.studyMode}</span>}
    </Link>
    <div className="ow-course-body">
      {course.category && <p className="ow-course-category">{course.category}</p>}
      <h3><Link to={'/course/' + encodeURIComponent(course.id)}>{course.title}</Link></h3>
      {course.description && <p className="ow-course-description">{course.description}</p>}
      <div className="ow-course-bottom">{course.duration ? <span><Icon name="clock" size={17} />{course.duration}</span> : <span>Explore the programme</span>}<Link to={'/course/' + encodeURIComponent(course.id)} aria-label={'View course: ' + course.title}>View Course <Icon size={17} /></Link></div>
    </div>
  </article>;
}
