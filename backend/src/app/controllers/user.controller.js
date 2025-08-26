import { asyncHandler } from "../middlewares/asyncHandler.js";
import Post from "../modals/blogPost.modal.js";
import User from "../modals/user.modal.js";
import Comment from "../modals/comment.modal.js";
import mongoose from "mongoose";

const getProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id).select("-password");
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.json(user);
});


const searchUsers = asyncHandler(async (req, res) => {
  const { username, email } = req.query;

  const filters = [];
  if (username) {
    filters.push({ name: { $regex: username, $options: "i" } });
  }
  if (email) {
    filters.push({ email: { $regex: email, $options: "i" } });
  }
  const query = {};
  if (filters.length > 0) {
    query.$or = filters;
  }

  const users = await User.aggregate([
    { $match: query },
    {
      $project: {
        name: 1,
        avatar: 1,
      },
    },
  ]);
  res.status(200).json(users);
});

const editProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid User ID");
  }

  const existingUser = await User.findById(id);
  if (!existingUser) {
    res.status(404);
    throw new Error("User not found in database");
  }

  let avatarPath = existingUser.avatar;

  if (req.file) {
    if (!req.file.mimetype.startsWith("image/")) {
      res.status(400);
      throw new Error("Only image files are allowed for avatar");
    }
    avatarPath = req.file.path;
  }

  const updatedUserData = {
    name: req.body?.name ?? existingUser.name,
    email: req.body?.email ?? existingUser.email,
    bio: req.body?.bio ?? existingUser.bio,
    avatar: avatarPath,
    socialLinks: req.body?.socialLinks ?? existingUser.socialLinks,
  };

  const updatedUser = await User.findByIdAndUpdate(id, updatedUserData, {
    new: true,
  });

  res.status(200).json(updatedUser);
});


const deleteProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    res.status(404);
    throw new Error("User not found");
  }
  if (id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("You are not authorized to delete this profile");
  }

  const user = await User.findById(id);
  user.scheduleDeletion(30);
});

const dashboardInfo = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!id) {
    return res.status(400).json({ message: "User ID is required" });
  }
  const user = await User.findById(id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const postStats = await Post.aggregate([
    { $match: { author: user._id } },
    {
      $group: {
        _id: null,
        postCount: { $sum: 1 },
        totalLikes: { $sum: { $size: "$likes" } },
      },
    },
  ]);
  const recentPosts = await Post.find({ author: user._id })
    .sort({ createdAt: -1 })
    .limit(5)
    .select("_id title createdAt");

  const recentComments = await Comment.aggregate([
    { $match: { user: user._id } },
    { $sort: { createdAt: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: "blogposts",
        localField: "post",
        foreignField: "_id",
        as: "postInfo",
      },
    },
    { $unwind: { path: "$postInfo", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 1,
        text: 1,
        createdAt: 1,
        post: { _id: "$postInfo._id", title: "$postInfo.title" },
      },
    },
  ]);

  res.status(200).json({
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      joinedAt: user.createdAt,
    },
    postCount: postStats[0]?.postCount || 0,
    totalLikes: postStats[0]?.totalLikes || 0,
    recentPosts,
    recentComments,
  });
});

export { getProfile, searchUsers, editProfile, deleteProfile, dashboardInfo };
