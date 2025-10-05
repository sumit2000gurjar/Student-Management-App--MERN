// middlewares/roleMiddleware.js

const isAdmin = (req, res, next) => {
  if (req.user.role !== "Admin") {
    return res.status(403).json({ message: "Access Denied, Admin Only" });
  }
  next();
};

// ✅ CommonJS export
module.exports = { isAdmin };
