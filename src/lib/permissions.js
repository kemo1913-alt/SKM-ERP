export const isAdmin = (user) => user?.role === 'admin';

export const userField = (user, key) => {
  if (!user) return undefined;
  return user[key] ?? user.data?.[key];
};

export const can = (user, perm) => isAdmin(user) || userField(user, perm) === true;

export const userWarehouse = (user) => userField(user, 'warehouse');

export const actorName = (user) => user?.email || '';