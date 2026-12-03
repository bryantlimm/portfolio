// 'Graphic Design' -> 'cat-graphic-design', so CSS can pick a color per category
export const categoryClass = (category) =>
  `cat-${(category || 'other').toLowerCase().replace(/\s+/g, '-')}`;