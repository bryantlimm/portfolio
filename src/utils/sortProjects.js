// Projects with a saved position come first; the rest follow, newest first.
export const sortProjects = (list) =>
  [...list].sort((a, b) => {
    const ao = a.order ?? Infinity;
    const bo = b.order ?? Infinity;
    if (ao !== bo) return ao < bo ? -1 : 1;
    return (new Date(b.date).getTime() || 0) - (new Date(a.date).getTime() || 0);
  });