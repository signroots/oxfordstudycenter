// The footer uses course categories on every page except the homepage,
// which builds its footer from the local category definitions.
export function academyResourcePlan(pathname, search = '') {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/') return ['courses', 'gallery'];
  const resources = ['categories'];
  if (path === '/courses' || path.startsWith('/courses/category/')) resources.push('courses');
  else if (path === '/about') resources.push('gallery', 'instructors');
  else if (path === '/events') resources.push('events');
  else if (path === '/gallery') resources.push('gallery');
  else if (path === '/news') resources.push(new URLSearchParams(search).get('tab') === 'blog' ? 'blog' : 'news');
  return resources;
}
