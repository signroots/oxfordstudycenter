// src/modules/course/course.service.ts

import { CourseModel } from "./course.model";
import { ICourse } from "./course.types";

export const formatCoursePrices = <T extends ICourse>(course: T) => {
  const { amount } = course;
  return {
    ...course,
    hidePriceFromPublic: course.hidePriceFromPublic ?? false,
    ...(course.mode?.includes("online") && (course.onlineAmount ?? amount) != null
      ? { onlineAmount: course.onlineAmount ?? amount }
      : {}),
    ...(course.mode?.includes("offline") && (course.offlineAmount ?? amount) != null
      ? { offlineAmount: course.offlineAmount ?? amount }
      : {}),
  };
};

export const publicCourse = <T extends ICourse>(course: T) => {
  const { hidePriceFromPublic, amount, onlineAmount, offlineAmount, ...rest } = course;
  return hidePriceFromPublic
    ? rest
    : { ...rest, amount, onlineAmount, offlineAmount };
};

export const createCourse = async (data: ICourse) => {
  return await CourseModel.create(data);
};

export const getCourses = async () => {
  const courses = await CourseModel.find().sort({
    createdAt: -1,
  }).lean();
  return courses.map(formatCoursePrices);
};

export const getSingleCourse = async (id: string) => {
  const course = await CourseModel.findById(id).lean();
  return course ? formatCoursePrices(course) : null;
};

export const getCoursesByCategory = async (
  category: string
) => {
  const courses = await CourseModel.find({
    category: {
      $regex: new RegExp(category, "i"),
    },
  }).sort({
    createdAt: -1,
  }).lean();
  return courses.map(formatCoursePrices);
};

export const getCategories = async () => {
  return await CourseModel.distinct("category");
};

export const updateCourse = async (
  id: string,
  data: Partial<ICourse>
) => {
  return await CourseModel.findByIdAndUpdate(
    id,
    data,
    {
      new: true,
    }
  );
};

export const deleteCourse = async (id: string) => {
  return await CourseModel.findByIdAndDelete(id);
};
