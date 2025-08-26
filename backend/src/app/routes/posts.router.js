import express from "express";
import { isAuthenticated } from "../middlewares/auth.middleware.js";
import { upload } from "../config/cloudinary.config.js";
import { 
    createPost, 
    getPostById, 
    getAllPosts, 
    getPostsByAuthor, 
    getPostsByTag,
    updatePost,
    deletePost,
    toggleLikePost,
    addComment,
    getPostComments
} from "../controllers/posts.controller.js";

const router = express.Router();

router.get("/", getAllPosts);

router.get("/author/:authorId", isAuthenticated, getPostsByAuthor);

router.get("/tag/:tag", getPostsByTag);

router.get("/:id", isAuthenticated, getPostById);

router.post(
  "/",
  isAuthenticated,
  upload.any(),
  createPost
);

router.put("/:id", isAuthenticated, upload.any(), updatePost);

router.delete("/:id", isAuthenticated, deletePost);

router.post("/:id/like", isAuthenticated, toggleLikePost);

router.post("/:id/comments", isAuthenticated, addComment);

router.get("/:id/comments", getPostComments);

export default router;
