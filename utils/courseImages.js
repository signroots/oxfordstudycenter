import fashionImage from '../assets/courses/Fashion.png';
import beautyImage from '../assets/courses/Beauty.png';
import itImage from '../assets/courses/IT.png';
import logo from '../assets/logo.png';

const images = { fashion: fashionImage, beauty: beautyImage, it: itImage };

export function categoryPlaceholder(key) {
  return images[key];
}

export function coursePlaceholder() {
  return logo;
}
