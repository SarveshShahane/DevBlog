import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      minLength: 5,
      maxLength: 100,
      required: true,
      trim: true,
    },
    content: {
      text: {
        type: String,
        required: true,
        minLength: 10,
        maxLength: 800,
        trim: true,
      },
      images: [
        {
          type: String,
          trim: true,
        },
      ],
      video: {
        type: String,
        trim: true,
      },
    },
    tags: [
      {
        type: String,
        required: true,
        trim: true,
        minLength: 2,
        maxLength: 15,
      },
    ],
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    comments: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
      },
    ],
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    status: {
      type: String,
      enum: ["Public", "Draft"],
      required: true,
    },
    slug: {
      type: String,
      unique: true,
      trim: true,
    },
  },
  { timestamps: true }
);

postSchema.pre('validate', function(next) {
  if (this.title && (this.isModified('title') || this.isNew)) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '') + '-' + Date.now();
  }
  
  if (!this.slug && this.title) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '') + '-' + Date.now();
  }
  
  next();
});


const Post = mongoose.model("Post", postSchema);
export default Post;
