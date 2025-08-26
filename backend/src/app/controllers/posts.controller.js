import { User, Post, Comment } from "../modals/index.js";
import { asyncHandler } from "../middlewares/asyncHandler.js";
import mongoose from "mongoose";

const getPostById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const objectId = new mongoose.Types.ObjectId(id);

  const post = await Post.aggregate([
    { $match: { _id: objectId } },

    {
      $lookup: {
        from: "users",
        localField: "author",
        foreignField: "_id",
        as: "author",
      },
    },
    { $unwind: "$author" },

    {
      $lookup: {
        from: "comments",
        localField: "comments",
        foreignField: "_id",
        as: "comments",
      },
    },
    { $unwind: { path: "$comments", preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: "users",
        localField: "comments.user",
        foreignField: "_id",
        as: "comments.user",
      },
    },
    { $unwind: { path: "$comments.user", preserveNullAndEmptyArrays: true } },

    {
      $group: {
        _id: "$_id",
        title: { $first: "$title" },
        content: { $first: "$content" },
        tags: { $first: "$tags" },
        author: { $first: "$author" },
        likes: { $first: "$likes" },
        status: { $first: "$status" },
        slug: { $first: "$slug" },
        createdAt: { $first: "$createdAt" },
        updatedAt: { $first: "$updatedAt" },
        comments: {
          $push: {
            $cond: {
              if: { $ne: ["$comments._id", null] },
              then: {
                _id: "$comments._id",
                text: "$comments.text",
                user: {
                  _id: "$comments.user._id",
                  name: "$comments.user.name",
                  email: "$comments.user.email",
                },
              },
              else: "$$REMOVE",
            },
          },
        },
      },
    },

    {
      $project: {
        title: 1,
        content: 1,
        tags: 1,
        status: 1,
        slug: 1,
        createdAt: 1,
        updatedAt: 1,
        likesCount: { $size: "$likes" },
        author: {
          id: "$author._id",
          name: "$author.name",
          email: "$author.email",
          avatar: "$author.avatar",
          bio: "$author.bio",
        },
        comments: 1,
        commentsCount: { $size: "$comments" },
      },
    },
  ]);

  if (post && post.length > 0) {
    const postData = post[0];

    const isOwner =
      req.user &&
      req.user.id &&
      req.user.id.toString() === postData.author.id.toString();

    if (!isOwner) {
      delete postData.status;
    }

    res.status(200).json({
      success: true,
      data: postData,
    });
  } else {
    res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }
});

const createPost = asyncHandler(async (req, res) => {
  const { title, tags, status } = req.body;
  let { content } = req.body;

  if (typeof content === "string") {
    try {
      content = JSON.parse(content);
    } catch (e) {
      content = { text: content };
    }
  }

  if (!title || !content?.text || !tags || !status) {
    return res.status(400).json({
      success: false,
      message: "Title, content text, tags, and status are required",
    });
  }

  if (req.files && req.files.length > 0) {
    const invalidFile = req.files.find(
      (file) => !file.mimetype.startsWith("image/") && !file.mimetype.startsWith("video/")
    );
    if (invalidFile) {
      return res.status(400).json({
        success: false,
        message: `Invalid file type: ${invalidFile.originalname}`,
      });
    }
  }

  let parsedTags = tags;
  if (typeof tags === "string") {
    try {
      parsedTags = JSON.parse(tags);
    } catch (e) {
      parsedTags = [tags];
    }
  }

  const postData = {
    title: title.trim(),
    content: {
      text: content.text.trim(),
      images: [],
      video: null,
    },
    tags: Array.isArray(parsedTags) ? parsedTags : [parsedTags],
    status,
    author: req.user.id,
  };

  if (req.files && req.files.length > 0) {
    const imageFiles = req.files.filter((file) => file.mimetype.startsWith("image/"));
    const videoFiles = req.files.filter((file) => file.mimetype.startsWith("video/"));
    if (imageFiles.length > 0) {
      postData.content.images = imageFiles.map((file) => file.path);
    }
    if (videoFiles.length > 0) {
      postData.content.video = videoFiles[0].path;
    }
  } else if (req.file && req.file.mimetype && req.file.mimetype.startsWith("video/")) {
    postData.content.video = req.file.path;
  }

  const post = await Post.create(postData);

  res.status(201).json({
    success: true,
    message: "Post created successfully",
    data: post,
  });
});

const getAllPosts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, tag, search } = req.query;
  const skip = (page - 1) * limit;

  const matchCriteria = { status: "Public" };

  if (tag) {
    matchCriteria.tags = { $in: [tag] };
  }

  if (search) {
    matchCriteria.$or = [
      { title: { $regex: search, $options: "i" } },
      { "content.text": { $regex: search, $options: "i" } },
    ];
  }

  const posts = await Post.aggregate([
    { $match: matchCriteria },
    { $sort: { createdAt: -1 } },
    { $skip: parseInt(skip) },
    { $limit: parseInt(limit) },

    {
      $lookup: {
        from: "users",
        localField: "author",
        foreignField: "_id",
        as: "author",
      },
    },
    { $unwind: "$author" },

    {
      $project: {
        title: 1,
        content: {
          text: { $substr: ["$content.text", 0, 150] },
          images: { $slice: ["$content.images", 1] },
        },
        tags: 1,
        slug: 1,
        createdAt: 1,
        likesCount: { $size: "$likes" },
        commentsCount: { $size: "$comments" },
        author: {
          id: "$author._id",
          name: "$author.name",
          avatar: "$author.avatar",
        },
      },
    },
  ]);

  const totalPosts = await Post.countDocuments(matchCriteria);
  const totalPages = Math.ceil(totalPosts / limit);
  res.status(200).json({
    success: true,
    data: posts,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalPosts,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

const getPostsByAuthor = asyncHandler(async (req, res) => {
  const { authorId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const author = await User.findById(authorId);
  if (!author) {
    return res.status(404).json({
      success: false,
      message: "Author not found",
    });
  }

  const isOwnPosts = req.user && req.user.id === authorId;
  const matchCriteria = { author: new mongoose.Types.ObjectId(authorId) };

  if (!isOwnPosts) {
    matchCriteria.status = "Public";
  }

  const posts = await Post.aggregate([
    { $match: matchCriteria },
    { $sort: { createdAt: -1 } },
    { $skip: parseInt(skip) },
    { $limit: parseInt(limit) },

    {
      $lookup: {
        from: "users",
        localField: "author",
        foreignField: "_id",
        as: "author",
      },
    },
    { $unwind: "$author" },

    {
      $project: {
        title: 1,
        content: {
          text: { $substr: ["$content.text", 0, 150] },
          images: { $slice: ["$content.images", 1] },
        },
        tags: 1,
        slug: 1,
        status: isOwnPosts ? 1 : 0,
        createdAt: 1,
        likesCount: { $size: "$likes" },
        commentsCount: { $size: "$comments" },
        author: {
          id: "$author._id",
          name: "$author.name",
          avatar: "$author.avatar",
        },
      },
    },
  ]);

  const totalPosts = await Post.countDocuments(matchCriteria);
  const totalPages = Math.ceil(totalPosts / limit);

  res.status(200).json({
    success: true,
    data: posts,
    author: {
      id: author._id,
      name: author.name,
      avatar: author.avatar,
      bio: author.bio,
    },
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalPosts,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

const getPostsByTag = asyncHandler(async (req, res) => {
  const { tag } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const matchCriteria = {
    status: "Public",
    tags: { $in: [tag] },
  };

  const posts = await Post.aggregate([
    { $match: matchCriteria },
    { $sort: { createdAt: -1 } },
    { $skip: parseInt(skip) },
    { $limit: parseInt(limit) },

    {
      $lookup: {
        from: "users",
        localField: "author",
        foreignField: "_id",
        as: "author",
      },
    },
    { $unwind: "$author" },

    {
      $project: {
        title: 1,
        content: {
          text: { $substr: ["$content.text", 0, 150] },
          images: { $slice: ["$content.images", 1] },
        },
        tags: 1,
        slug: 1,
        createdAt: 1,
        likesCount: { $size: "$likes" },
        commentsCount: { $size: "$comments" },
        author: {
          id: "$author._id",
          name: "$author.name",
          avatar: "$author.avatar",
        },
      },
    },
  ]);

  const totalPosts = await Post.countDocuments(matchCriteria);
  const totalPages = Math.ceil(totalPosts / limit);

  const relatedTags = await Post.aggregate([
    { $match: { status: "Public", tags: { $in: [tag] } } },
    { $unwind: "$tags" },
    { $match: { tags: { $ne: tag } } },
    { $group: { _id: "$tags", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
    { $project: { tag: "$_id", count: 1, _id: 0 } },
  ]);

  res.status(200).json({
    success: true,
    data: posts,
    tag: tag,
    relatedTags: relatedTags,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalPosts,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

const updatePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, tags, status } = req.body;
  let { content } = req.body;

  const post = await Post.findById(id);
  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }

  if (post.author.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to update this post",
    });
  }

  if (typeof content === "string") {
    try {
      content = JSON.parse(content);
    } catch (e) {
      content = { text: content };
    }
  }

  if (title) post.title = title.trim();
  if (content?.text) post.content.text = content.text.trim();
  if (tags) {
    let parsedTags = tags;
    if (typeof tags === "string") {
      try {
        parsedTags = JSON.parse(tags);
      } catch (e) {
        parsedTags = [tags];
      }
    }
    post.tags = Array.isArray(parsedTags) ? parsedTags : [parsedTags];
  }
  if (status) post.status = status;

  if (req.files && req.files.length > 0) {
    const invalidFile = req.files.find(
      (file) => !file.mimetype.startsWith("image/") && !file.mimetype.startsWith("video/")
    );
    if (invalidFile) {
      return res.status(400).json({
        success: false,
        message: `Invalid file type: ${invalidFile.originalname}`,
      });
    }
    const imageFiles = req.files.filter((file) => file.mimetype.startsWith("image/"));
    const videoFiles = req.files.filter((file) => file.mimetype.startsWith("video/"));
    if (imageFiles.length > 0) {
      post.content.images = imageFiles.map((file) => file.path);
    }
    if (videoFiles.length > 0) {
      post.content.video = videoFiles[0].path;
    }
  }

  const updatedPost = await post.save();

  res.status(200).json({
    success: true,
    message: "Post updated successfully",
    data: updatedPost,
  });
});

const deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const post = await Post.findById(id);
  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }

  if (post.author.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to delete this post",
    });
  }

  await Post.findByIdAndDelete(id);

  res.status(200).json({
    success: true,
    message: "Post deleted successfully",
  });
});

const toggleLikePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const post = await Post.findById(id);
  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }

  const userObjectId = new mongoose.Types.ObjectId(userId);
  const isLiked = post.likes.includes(userObjectId);

  if (isLiked) {
    post.likes = post.likes.filter((like) => !like.equals(userObjectId));
  } else {
    post.likes.push(userObjectId);
  }

  await post.save();

  res.status(200).json({
    success: true,
    message: isLiked ? "Post unliked" : "Post liked",
    data: {
      isLiked: !isLiked,
      likesCount: post.likes.length,
    },
  });
});

const addComment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { text } = req.body;

  if (!text || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: "Comment text is required",
    });
  }

  const post = await Post.findById(id);
  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }

  const comment = await Comment.create({
    user: req.user.id,
    text: text.trim(),
  });

  post.comments.push(comment._id);
  await post.save();

  await comment.populate("user", "name email avatar");

  res.status(201).json({
    success: true,
    message: "Comment added successfully",
    data: comment,
  });
});

const getPostComments = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;

  const post = await Post.findById(id);
  if (!post) {
    return res.status(404).json({
      success: false,
      message: "Post not found",
    });
  }

  const comments = await Comment.find({ _id: { $in: post.comments } })
    .populate("user", "name email avatar")
    .sort({ createdAt: -1 })
    .skip(parseInt(skip))
    .limit(parseInt(limit));

  const totalComments = post.comments.length;
  const totalPages = Math.ceil(totalComments / limit);

  res.status(200).json({
    success: true,
    data: comments,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalComments,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

export {
  getPostById,
  createPost,
  getAllPosts,
  getPostsByAuthor,
  getPostsByTag,
  updatePost,
  deletePost,
  toggleLikePost,
  addComment,
  getPostComments,
};
