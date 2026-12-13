/**
 * Role-Based Access Control (RBAC) Middleware
 * Restricts route access to users whose role matches one of the allowed roles.
 * Must be placed AFTER authenticateJWT so req.user is populated.
 *
 * @param  {...string} allowedRoles - Permitted roles (e.g., 'admin', 'user')
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: authentication required',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: role '${req.user.role}' does not have permission to access this resource`,
      });
    }

    next();
  };
};

module.exports = authorizeRoles;
