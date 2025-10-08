export interface IMessage extends Document {
    _id: string;
    type: string;
    textOrPathToFile: string;
    roomId: string;
    userId: string;
    status: 'sent' | 'delivered' | 'seen' | 'failed';
    createdAt?: Date;
    updatedAt?: Date;
}

export interface MessagePayload {
    type: string;
    textOrPathToFile: string;
    roomId: string;
    userId: string;
    status: 'sent' | 'delivered' | 'seen' | 'failed';
}