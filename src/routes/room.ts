import { Router } from 'express';
import { 
    createRoom, 
    getRooms, 
    getRoomById, 
    updateRoom, 
    deleteRoom, 
    addUserToRoom, 
    removeUserFromRoom 
} from '../controllers/room';

const router = Router();

router.post('/rooms', createRoom);
router.get('/rooms', getRooms);
router.get('/rooms/:id', getRoomById);
router.put('/rooms/:id', updateRoom);
router.delete('/rooms/:id', deleteRoom);
router.post('/rooms/:id/members', addUserToRoom);
router.delete('/rooms/:id/members', removeUserFromRoom);

export default router;
