const USER_ADMIN_ROLES = ["owner", "manager", "assistant manager"];

/** Rejects any request without a logged-in session. */
export function requireAuth(req, res, next) {
  if (req.session?.isAuth) {
    return next();
  }
  res.status(401).json({ error: "Please sign in first" });
}

/** Lets signed-in staff read users, but only management change them. */
export function requireUserAdminForWrites(req, res, next) {
  const role = String(req.session?.userRole || "").toLowerCase();

  if (req.method === "GET" || USER_ADMIN_ROLES.includes(role)) {
    return next();
  }
  res.status(403).json({ error: "You do not have permission to do this" });
}
