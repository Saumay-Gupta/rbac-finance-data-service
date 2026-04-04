const authorizationRole = (...allowedRoles) => {
    return (req, res, next) => {
    try{
      if (!allowedRoles.includes(req.user.role) || req.user.status === 'Inactive') {
        return res.status(403).json({ message: "Access Denied" });
      }

      next();
    } catch (error) {
      return res.status(500).json({ message: "Authorization error" });
    }
}
}

export default authorizationRole;