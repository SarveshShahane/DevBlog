import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  password: {
    type: String,
    minlength: 8,
    required: true,
    trim: true,
  },
  bio: {
    type: String,
    maxlength: 150,
  },
  avatar: {
    type: String,
    default: "https://via.placeholder.com/150",
  },
  socialLinks: {
    github: String,
    x: String,
    linkedin: String,
    website: String,
  },
  deletion: {
    isStarted: {
      type: Boolean,
      default: false,
    },
    startedAt: {
      type: Date,
    },
    deletionDate: {
      type: Date,
    },
    gracePeriodDays: {
      type: Number,
      default: 30,
    },
  }
});

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const saltRounds = parseInt(process.env.SALT_NUM) || 10;
  this.password = await bcrypt.hash(this.password, saltRounds);
  next();
});

userSchema.methods.comparePassword = async function (password) {
  try {
    return await bcrypt.compare(password, this.password);
  } catch (e) {
    console.error("Error comparing password:", e);
    return false;
  }
};

userSchema.methods.scheduleDeletion = function (days) {
  this.deletion.isStarted = true;
  this.deletion.startedAt = new Date();
  this.deletion.deletionDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return this.save();
};

userSchema.methods.cancelDeletion = function () {
  this.deletion.isStarted = false;
  this.deletion.startedAt = null;
  this.deletion.deletionDate = null;
  return this.save();
};


const User = mongoose.model("User", userSchema);

export default User;
