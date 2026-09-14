export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role (${req.user?.role || 'unauthenticated'}) is not authorized to access this resource`,
      });
    }
    next();
  };
};

export default authorizeRoles;
