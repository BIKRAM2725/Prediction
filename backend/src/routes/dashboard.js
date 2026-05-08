import express from "express";
import { requireSignIn, authorizeRoles } from "../middlewares/authMiddleware.js";
import { userDashboardController } from "../controller/userDashboardController.js";
import { adminDashboardController } from "../controller/adminDashboardController.js";


const router = express.Router();

router.get("/admin-dashboard" ,
   requireSignIn,
   authorizeRoles("admin"), 
   (req,res) => {

    res.send("Admin Dashboard");
}
);

router.get("/shop-dashboard",
  requireSignIn,
  authorizeRoles("shop"),
  adminDashboardController
);

router.get("/user-dashboard",
  requireSignIn,
  authorizeRoles("user"),
  userDashboardController
);

export default router;