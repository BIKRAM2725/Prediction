import JWT from "jsonwebtoken";

export const requireSignIn = (req, res, next) => {
  try {
    let token = req.headers.authorization;

    if (!token) {
      return res.status(401).json({ error: "No token" });
    }
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    const decode = JWT.verify(token, process.env.JWT_SECRET);

    req.user = decode; // { id, role }

    next();

  } catch (error) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

export const authorizeRoles = (...roles) => {  // for multiple role 
   //  export const authorizeRole = (role) => {  // for single role
  return (req, res, next) => {

    if (!req.user) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access denied" });
    }

    next();
  };
};