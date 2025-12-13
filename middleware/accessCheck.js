exports.checkAccess = (key) => {
    return (req, res, next) => {
  
      // 👑 Admin always allowed
      if (req.user.role === "admin") return next();
  
      // 👤 User permission check
      if (req.user.access && req.user.access[key]) {
        return next();
      }
  
      return res.status(403).render("errors/403", {
        message: "Access Denied"
      });
    };
  };
  