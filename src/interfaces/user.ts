export interface IUser extends Document {
    _id: string;
    name: string;
    username: string;
    email: string;
    password: string;
    createdAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
    online: boolean;
}
