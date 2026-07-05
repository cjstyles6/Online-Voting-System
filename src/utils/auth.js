export function getSessionRole(session) {
  return session?.user?.app_metadata?.role || null;
}

export function hasAllowedRole(role, allowedRoles = []) {
  if (allowedRoles.length === 0) {
    return true;
  }

  return Boolean(role && allowedRoles.includes(role));
}

