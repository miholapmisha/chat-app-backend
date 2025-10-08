import { Document } from 'mongoose';
import { IUser } from './user';
import { IMessage } from './message';

export interface IRoom extends Document {
    members: IUser['_id'][];
    type: 'private' | 'public';
    name?: string;
}
