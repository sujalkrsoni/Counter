// middlewares/health.js
export const healthCheck = (req, res, next) => {
  if (req.path === "/health") {
    return res.status(200).json({
      status: "ok",
      pid: process.pid,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  }
  next();
};
