import { Server, Socket } from 'socket.io'
import { Express } from 'express'
import { createServer } from 'http'
import { redis } from './redis'
import type { MessagePayload } from '../interfaces/message'
import { Message as MessageModel } from '../models/message'
import { Room } from '../models/room'
import type { IMessage } from '../interfaces/message'

const createSocketServer = (app: Express) => {
    const server = createServer(app)

    const corsOrigin = process.env.ALLOWED_ORIGIN
        ? process.env.ALLOWED_ORIGIN.split(',')
        : '*';

    const io = new Server(server, {
        cors: {
            origin: corsOrigin,
            credentials: true
        },
        serveClient: false
    })

    io.on('connection', (socket) => {

        attachUserHandlers(socket)
        attachRoomHandlers(io, socket)
        attachMessageHandlers(io, socket)

        socket.on('disconnect', async () => {
            const userId = socket.data.userId;
            await redis.srem('connected_users', userId)
            socket.broadcast.emit('user:disconnected', userId);
        });
    })

    server.listen(process.env.SOCKET_PORT || 3001, () => {
        console.log(`Socket server running at http://localhost:${process.env.SOCKET_PORT || 3001}`);
    })
}

const attachUserHandlers = (socket: Socket) => {

    socket.on('user:connect', async (userId: string) => {
        socket.join(`user-${userId}`)
        socket.data.userId = userId;
        await redis.sadd('connected_users', userId)
        socket.broadcast.emit('user:connected', userId)
    })

    socket.on('user:join', async (roomId: string) => {
        socket.join(roomId)
    })
}

const attachRoomHandlers = (io: Server, socket: Socket) => {
    socket.on('room:join', async (roomId: string, message: MessagePayload | undefined) => {
        socket.join(roomId)
        socket.data.roomId = roomId;

        if (message) {
            const savedMessage = await MessageModel.create(message)
            io.to(roomId).emit('message:added', savedMessage)
        }
    })
}

const attachMessageHandlers = (io: Server, socket: Socket) => {
    socket.on('message:add', async (message: IMessage, callback) => {
        try {

            // await new Promise(resolve => setTimeout(resolve, 2000));

            io.to(message.roomId).emit('message:added', message);

            const room = await Room.findById(message.roomId).select('members');
            if (!room) return;

            room.members.forEach(userId => {
                const userIdStr = userId.toString();

                const userSockets = Array.from(io.sockets.sockets.values())
                    .filter(s => s.data.userId === userIdStr);

                userSockets.forEach(userSocket => {
                    if (!userSocket.rooms.has(message.roomId)) {
                        io.to(`user-${userIdStr}`).emit('notification:new_message', message);
                    }
                });
            });

            MessageModel.updateOne({ _id: message._id }, { $set: { status: 'delivered' } }).exec()
            if (callback) {
                callback({success: true, payload: message})
            }

        } catch (error) {
            if (callback) {
                callback({success: false, payload: error})
            }
        }
    });

    socket.on('message:seen', async (roomId: string, messageIds: string[]) => {
        if (roomId) {
            MessageModel.updateMany({ _id: { $in: messageIds } }, { $set: { status: 'seen' } }).exec()
            io.to(roomId).emit('message:seen', roomId, messageIds)
        }
    })
}

const sendMessage = () => {

}

export default createSocketServer;