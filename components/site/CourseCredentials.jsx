import React from "react";
import "./course-credentials.css";

export default function CourseCredentials({ category, className = "" }) {
  const authorities = category?.certificationAuthorities || [];
  if (!authorities.length) return null;

  return (
    <ul className={`ow-course-credentials ${className}`} aria-label="Certifications and approvals">
      {authorities.map((authority) => (
        <li className="ow-course-credential" key={authority.key}>
          <div className="ow-course-credential-logo">
            <img
              src={authority.logo}
              alt={authority.logoAlt}
              width="80"
              height="48"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="ow-course-credential-copy">
            <strong>{authority.name}</strong>
            <small>{authority.status}</small>
          </div>
        </li>
      ))}
    </ul>
  );
}
