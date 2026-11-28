import fashionImage from "../assets/courses/Fashion.png";
import beautyImage from "../assets/courses/Beauty.png";
import itImage from "../assets/courses/IT.png";
import othersImage from "../assets/courses/others.png";
import logo from "../assets/logo.png";

const images = {
  fashion: fashionImage,
  beauty: beautyImage,
  it: itImage,
  others: othersImage,
};

export function categoryPlaceholder(key) {
  return images[key] || logo;
}

export function coursePlaceholder() {
  return logo;
}