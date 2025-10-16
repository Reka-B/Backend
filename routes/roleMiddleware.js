function verifyRole(allowedRoles) {
  return (req, res, next) => {
    const userRole = req.user?.role;

    if (!userRole)
      return res.status(403).json({ success: false, message: "No role found in token" });

    if (!allowedRoles.includes(userRole))
      return res.status(403).json({ success: false, message: "Access denied! Unauthorized role" });

    next();
  };
}

module.exports = verifyRole;
