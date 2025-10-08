import { Request, Response } from "express";
import { User } from "../models/user";
import { Room } from "../models/room";
import { redis } from "../config/redis";

export const registerUser = async (req: Request, res: Response) => {
    try {
        const { name, username, email, password } = req.body;

        if (!username || !email || !password) {
            return res.status(400).json({ message: "Please fill in all fields" });
        }

        const userExists = await User.findOne({ or: [{ email }, { username }] });

        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const user = await User.create({
            name,
            username,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
            });
        } else {
            res.status(400).json({ message: "Invalid user data" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Please fill in all fields" });
        }

        const user = await User.findOne({ email }).select("+password");

        if (user && (await user.comparePassword(password))) {
            res.json({
                _id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
            });
        } else {
            res.status(401).json({ message: "Invalid email or password" });
        }
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await User.find({});
        const onlineUsers = await redis.smembers('connected_users');

        res.json(
            users.map(user => ({
                ...user.toObject(),
                online: onlineUsers.includes(String(user._id))
            }))
        );
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
};

export const getSuggestedUser = async (req: Request, res: Response) => {
    try {
        const userId = req.params.userId;
        if (!userId) {
            return res.status(400).json({ message: "User ID is required" });
        }

        const privateRooms = await Room.find({
            type: 'private',
            members: userId
        });

        const excludedUserIds = new Set<string>();
        privateRooms.forEach(room => {
            room.members.forEach((memberId: any) => {
                if (String(memberId) !== userId) {
                    excludedUserIds.add(String(memberId));
                }
            });
        });

        const users = await User.find({
            _id: { $ne: userId, $nin: Array.from(excludedUserIds) }
        }).limit(5);

        res.json(users.map(user => user.toObject()));
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
}