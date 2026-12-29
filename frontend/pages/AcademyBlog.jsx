import React from "react";
import { Navigate } from "react-router-dom";
export default function AcademyBlog() {
  return <Navigate to="/news?tab=blog" replace />;
}
