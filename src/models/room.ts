import mongoose, { Model, Schema, model } from 'mongoose';
import { IRoom } from '../interfaces/room';

const roomSchema = new Schema<IRoom>(
    {
        members: [{
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        }],
        type: {
            type: String,
            enum: ['private', 'public'],
            required: true,
        },
        name: {
            type: String,
            required: function () {
                // @ts-ignore
                return this.type === 'public';
            }
        }
    },
    {
        timestamps: true,
    }
);

export const Room: Model<IRoom> =
    mongoose.models.Room || mongoose.model<IRoom>('Room', roomSchema);
