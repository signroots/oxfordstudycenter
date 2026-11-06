export const SCHOOLS = [
  { key: 'fashion', match: /fashion|garment|aari|stitch|tailor/i, title: 'School of Fashion Design', shortTitle: 'Fashion Design', icon: 'scissors', description: 'Give your imagination a form. Explore the art of design, garments, and creative expression.' },
  { key: 'beauty', match: /beaut|cosmet/i, title: 'School of Beauty & Cosmetology', shortTitle: 'Beauty & Cosmetology', icon: 'sparkle', description: 'Explore beauty, personal care, and the craft of a confident transformation.' },
  { key: 'computer', match: /computer|computing|application|information|digital/i, title: 'School of Computer Applications', shortTitle: 'Computer Applications', icon: 'laptop', description: 'Build your digital confidence with skills for an increasingly connected world.' },
  { key: 'commerce', match: /commerce|financ|account|business/i, title: 'School of Commerce & Financial Management', shortTitle: 'Commerce & Finance', icon: 'chart', description: 'Discover the knowledge behind business, accounts, and financial management.' },
];
export function schoolsFor(categories) {
  return SCHOOLS.map(school => ({ ...school, category: categories.find(category => school.match.test(category)) || '' }));
}
export function displayDate(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
