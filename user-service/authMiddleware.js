const axios = require("axios");
const AUTH_SERVICE_URL = "http://auth-service:10000/verify";

module.exports = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "No token" });
  try {
    const response = await axios.get(AUTH_SERVICE_URL, {
      headers: { Authorization: authHeader },
    });
    const user = response.data.user; // { id, role }
    // Only allow admins
    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};
