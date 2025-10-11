import { Request, Response } from 'express';
import { Message } from '../models/message';
import { IMessage } from '../interfaces/message';
import mongoose from 'mongoose';

export const createMessage = async (req: Request, res: Response) => {
    try {
        const { _id, ...messagePayload } = req.body;
        console.log("Message payload: ", messagePayload);
        const messageData = {
            ...messagePayload,
            roomId: mongoose.Types.ObjectId.createFromHexString(req.body.roomId),
            userId: mongoose.Types.ObjectId.createFromHexString(req.body.userId)
        };
        const message: IMessage = await Message.create(messageData);

        res.status(201).json(message);
    } catch (error) {
        console.log("Message creation error:", error);
        res.status(500).json({ error: 'An error occurred while creating the message.' });
    }
};

export const getMessages = async (req: Request, res: Response) => {
    try {
        const { roomId, userId, search } = req.query;
        const query: any = {};

        if (roomId) {
            query.roomId = roomId;
        }

        if (userId) {
            query.userId = userId;
        }

        if (search) {
            query.textOrPathToFile = { $regex: search, $options: 'i' };
        }

        const messages: IMessage[] = await Message.find(query);
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while fetching messages.' });
    }
};

export const getMessageById = async (req: Request, res: Response) => {
    try {
        const message: IMessage | null = await Message.findById(req.params.id);
        if (message) {
            res.status(200).json(message);
        } else {
            res.status(404).json({ error: 'Message not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while fetching the message.' });
    }
};

export const updateMessage = async (req: Request, res: Response) => {
    try {
        const message: IMessage | null = await Message.findOneAndUpdate({ _id: req.params.id }, req.body, { new: true });
        if (message) {
            res.status(200).json(message);
        } else {
            res.status(404).json({ error: 'Message not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while updating the message.' });
    }
};

export const deleteMessage = async (req: Request, res: Response) => {
    try {
        const message: IMessage | null = await Message.findOneAndDelete({ _id: req.params.id });
        if (message) {
            res.status(200).json({ message: 'Message deleted successfully.' });
        } else {
            res.status(404).json({ error: 'Message not found.' });
        }
    } catch (error) {
        res.status(500).json({ error: 'An error occurred while deleting the message.' });
    }
};
