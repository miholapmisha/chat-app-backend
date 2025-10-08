import { Request, Response } from 'express';
import { Room } from '../models/room';
import { IRoom } from '../interfaces/room';
import mongoose from 'mongoose';
import { Message } from '../models/message';
import { redis } from '../config/redis';

export const createRoom = async (req: Request, res: Response) => {
    try {
        const members = (req.body.members || []).map((id: string) => mongoose.Types.ObjectId.createFromHexString(id));
        const { _id, ...roomData } = { ...req.body, members };

        if (roomData.type === 'private') {
            const existingRoom = await Room.findOne({
                type: 'private',
                members: { $all: members, $size: members.length }
            });

            if (existingRoom) {
                return res.status(409).json({ error: 'Private room with these members already exists.', room: existingRoom });
            }
        }

        const room = await Room.create(roomData);
        res.status(201).json(room);
    } catch (error) {
        console.log("Room creation error:", error);
        res.status(500).json({ error: 'An error occurred while creating the room.' });
    }
};

export const getRooms = async (req: Request, res: Response) => {
    try {
        const { userId } = req.query;
        const query = userId ? { members: userId } : {};
        const rooms: IRoom[] = await Room.find(query).populate('members').lean();

        const roomsWithLastMessageAndOnlineStatus = await Promise.all(
            rooms.map(async (room) => {
                const lastMessage = await Message.findOne({ roomId: room._id })
                    .sort({ createdAt: -1 })
                    .lean();

                const membersWithOnlineStatus = await Promise.all(
                    room.members.map(async (member: any) => {
                        const isOnline = await redis.sismember('connected_users', member._id.toString());
                        return { ...member, online: !!isOnline };
                    })
                );

                return { ...room, members: membersWithOnlineStatus, lastMessage };
            })
        );

        res.status(200).json(roomsWithLastMessageAndOnlineStatus);
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while fetching rooms.' });
    }
};

export const getRoomById = async (req: Request, res: Response) => {
    try {
        const room: IRoom | null = await Room.findById(req.params.id).populate('members').lean();
        if (room) {
            const lastMessage = await Message.findOne({ roomId: room._id })
                .sort({ createdAt: -1 })
                .lean();

            const membersWithOnlineStatus = await Promise.all(
                room.members.map(async (member: any) => {
                    const isOnline = await redis.sismember('connected_users', member._id.toString());
                    return { ...member, online: !!isOnline };
                })
            );

            res.status(200).json({ ...room, members: membersWithOnlineStatus, lastMessage });
        } else {
            res.status(404).json({ error: 'Room not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while fetching the room.' });
    }
};

export const updateRoom = async (req: Request, res: Response) => {
    try {
        const room: IRoom | null = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (room) {
            res.status(200).json(room);
        } else {
            res.status(404).json({ error: 'Room not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while updating the room.' });
    }
};

export const deleteRoom = async (req: Request, res: Response) => {
    try {
        const room: IRoom | null = await Room.findByIdAndDelete(req.params.id);
        if (room) {
            res.status(200).json({ message: 'Room deleted successfully.' });
        } else {
            res.status(404).json({ error: 'Room not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while deleting the room.' });
    }
};

export const addUserToRoom = async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const room: IRoom | null = await Room.findByIdAndUpdate(
            req.params.id,
            { $addToSet: { members: userId } },
            { new: true }
        ).populate('members');
        if (room) {
            res.status(200).json(room);
        } else {
            res.status(404).json({ error: 'Room not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while adding user to the room.' });
    }
};

export const removeUserFromRoom = async (req: Request, res: Response) => {
    try {
        const { userId } = req.body;
        const room: IRoom | null = await Room.findByIdAndUpdate(
            req.params.id,
            { $pull: { members: userId } },
            { new: true }
        ).populate('members');
        if (room) {
            res.status(200).json(room);
        } else {
            res.status(404).json({ error: 'Room not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while removing user from the room.' });
    }
};
