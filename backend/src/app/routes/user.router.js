import express from "express";
const router = express.Router();
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import {
  getProfile,
  searchUsers,
  editProfile,
  deleteProfile,
  dashboardInfo,

} from "../controllers/user.controller.js";
import { upload } from "../config/cloudinary.config.js";

router.get("/:id", isAuthenticated, getProfile);

router.get("/search", isAuthenticated, searchUsers);

router.get('/dashboard/:id',isAuthenticated,dashboardInfo)

router.put("/:id", isAuthenticated, upload.single("avatar"), editProfile);

router.delete("/:id", isAuthenticated, deleteProfile);
export default router;
