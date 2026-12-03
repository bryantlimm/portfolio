// Supports old Firestore docs that only have a single `name` field.
export const splitName = (data = {}) => {
  if (data.firstName !== undefined || data.lastName !== undefined) {
    return { firstName: data.firstName || '', lastName: data.lastName || '' };
  }
  const parts = (data.name || '').trim().split(/\s+/);
  const lastName = parts.length > 1 ? parts.pop() : '';
  return { firstName: parts.join(' '), lastName };
};