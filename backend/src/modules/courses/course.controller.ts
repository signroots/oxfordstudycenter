// src/modules/course/course.controller.ts

import { Request, Response } from "express";
import * as courseService from "./course.service";
import asyncHandler from "../../utils/asyncHandler";
import { ICourse } from "./course.types";

interface CourseParams {
  id: string;
}

interface CategoryParams {
  category: string;
}

// Some forms submit a legacy amount placeholder when mode-specific prices are used.
const courseFields = (body: Record<string, unknown>) => {
  const data = { ...body };
  const amount = data.amount;
  const hasModePrice = [data.onlineAmount, data.offlineAmount].some(
    (value) => value != null && value !== ""
  );
  if (
    hasModePrice &&
    (amount == null || amount === "" || amount === "NaN" ||
      (typeof amount === "number" && Number.isNaN(amount)))
  ) {
    delete data.amount;
  }
  return data;
};

export const createCourse = asyncHandler(
  async (req: Request, res: Response) => {

    const image = (req.file as any)?.location;

    const course = await courseService.createCourse({
      ...courseFields(req.body),
      image,
    } as ICourse);

    res.status(201).json({
      success: true,
      data: course,
    });
  }
);

export const getCourses = asyncHandler(
  async (_req: Request, res: Response) => {

    const courses = await courseService.getCourses();

    res.status(200).json({
      success: true,
      data: courses.map(courseService.publicCourse),
    });
  }
);

export const getSingleCourse = asyncHandler(
  async (
    req: Request<CourseParams>,
    res: Response
  ) => {

    const course =
      await courseService.getSingleCourse(
        req.params.id
      );

    res.status(200).json({
      success: true,
      data: course ? courseService.publicCourse(course) : null,
    });
  }
);

export const getCoursesByCategory = asyncHandler(
  async (
    req: Request<CategoryParams>,
    res: Response
  ) => {

    const courses =
      await courseService.getCoursesByCategory(
        req.params.category
      );

    res.status(200).json({
      success: true,
      data: courses.map(courseService.publicCourse),
    });
  }
);

export const getAdminCourses = asyncHandler(async (_req: Request, res: Response) => {
  const courses = await courseService.getCourses();
  res.status(200).json({ success: true, data: courses });
});

export const getAdminCourse = asyncHandler(async (req: Request<CourseParams>, res: Response) => {
  const course = await courseService.getSingleCourse(req.params.id);
  res.status(200).json({ success: true, data: course });
});

export const getCategories = asyncHandler(
  async (_req: Request, res: Response) => {

    const categories =
      await courseService.getCategories();

    res.status(200).json({
      success: true,
      data: categories,
    });
  }
);

export const updateCourse = asyncHandler(
  async (
    req: Request<CourseParams>,
    res: Response
  ) => {

    const image = (req.file as any)?.location;

    const updatedData = {
      ...courseFields(req.body),

      ...(image && {
        image,
      }),

    };

    const course =
      await courseService.updateCourse(
        req.params.id,
        updatedData
      );

    res.status(200).json({
      success: true,
      data: course,
    });
  }
);

export const deleteCourse = asyncHandler(
  async (
    req: Request<CourseParams>,
    res: Response
  ) => {

    await courseService.deleteCourse(
      req.params.id
    );

    res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  }
);
