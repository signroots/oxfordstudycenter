import fashionImage from '../assets/courses/Fashion.png';
import beautyImage from '../assets/courses/Beauty.png';
import itImage from '../assets/courses/IT.png';
import generalImage from '../assets/course-general-placeholder.svg';
import { COURSE_CATEGORIES, courseInCategory } from './courseCategories.mjs';

const images = { fashion: fashionImage, beauty: beautyImage, it: itImage };

export function categoryPlaceholder(key) {
  return images[key];
}

export function coursePlaceholder(course) {
  const category = COURSE_CATEGORIES.find(item => courseInCategory(course, item));
  return category ? images[category.key] : generalImage;
}
