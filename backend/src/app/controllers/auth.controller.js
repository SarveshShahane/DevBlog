import dotenv from 'dotenv';
dotenv.config();

import User from "../modals/user.modal.js";
import jwt from "jsonwebtoken";
import COOKIE_OPTIONS from "../utils/cookieOptions.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_key";

export const register = async (req, res) => {
	try {
		const { name, email, password } = req.body;
		if (!name || !email || !password) {
			return res.status(400).json({ message: "All fields are required" });
		}
		const userExists = await User.findOne({ email });
		if (userExists) {
			return res.status(409).json({ message: "User already exists" });
		}
		const user = await User.create({ name, email, password });
		const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
		res.cookie("token", token, COOKIE_OPTIONS);
		res.status(201).json({
			message: "User registered successfully",
			user: { id: user._id, name: user.name, email: user.email },
		});
	} catch (err) {
		res.status(500).json({ message: "Registration failed", error: err.message });
	}
};


export const login = async (req, res) => {
	try {
		const { email, password } = req.body;
		if (!email || !password) {
			return res.status(400).json({ message: "All fields are required" });
		}
		const user = await User.findOne({ email });
		if (!user) {
			return res.status(401).json({ message: "Invalid credentials" });
		}
		const isMatch = await user.comparePassword(password);
		if (!isMatch) {
			return res.status(401).json({ message: "Invalid credentials" });
		}
		const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
		res.cookie("token", token, COOKIE_OPTIONS);
		res.status(200).json({
			message: "Login successful",
			user: { id: user._id, name: user.name, email: user.email },
		});
	} catch (err) {
		res.status(500).json({ message: "Login failed", error: err.message });
	}
};


export const logout = (req, res) => {
	res.clearCookie("token", COOKIE_OPTIONS);
	res.status(200).json({ message: "Logged out successfully" });
};

export const me = async (req, res) => {
	try {
		const user = await User.findById(req.user.id).select("-password");
		if (!user) {
			return res.status(404).json({ message: "User not found" });
		}
		res.status(200).json({
			message: "User profile retrieved successfully",
			user: {
				id: user._id,
				name: user.name,
				email: user.email,
				bio: user.bio,
				avatar: user.avatar,
				socialLinks: user.socialLinks,
				createdAt: user.createdAt,
				postsCount: user.postsCount || 0,
				followersCount: user.followersCount || 0,
				followingCount: user.followingCount || 0,
			},
		});
	} catch (err) {
		res.status(500).json({ message: "Failed to get user profile", error: err.message });
	}
};
