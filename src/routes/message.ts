import { Router } from 'express';
import { createMessage, getMessages, getMessageById, updateMessage, deleteMessage } from '../controllers/message';

const router = Router();

router.post('/messages', createMessage);
router.get('/messages', getMessages);
router.get('/messages/:id', getMessageById);
router.put('/messages/:id', updateMessage);
router.delete('/messages/:id', deleteMessage);

export default router;
