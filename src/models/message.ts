import mongoose, { Model, Schema, model } from 'mongoose';
import { IMessage } from '../interfaces/message';

export const MESSAGE_STATUSES = ['sent', 'delivered', 'seen', 'failed'] as const;

const messageSchema = new Schema<IMessage>(
    {
        type: {
            type: String,
            required: true,
        },
        textOrPathToFile: {
            type: String,
            required: true,
        },
        roomId: {
            type: String,
            required: true,
        },
        userId: {
            type: String,
            required: true,
        },
        status: {
            type: String,
            enum: MESSAGE_STATUSES,
            default: 'sent'
        }
    },
    {
        timestamps: true,
    }
);

export const Message: Model<IMessage> = mongoose.models.Message || mongoose.model<IMessage>('Message', messageSchema);