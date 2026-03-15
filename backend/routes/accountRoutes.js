import express from 'express';
import { getBalance, getStatement, transferMoney, getUsersToTransfer } from '../controllers/accountController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/balance', getBalance);
router.get('/statement', getStatement);
router.post('/transfer', transferMoney);

// The instructions mapped `GET /api/users` but `accountRoutes` is mapped to `/api/account`.
// Let's also map it to `/api/account/users` and `/api/users` in server.js or just expose it.
// I'll add it here and we'll map `/api/users` in `server.js` too.
router.get('/users', getUsersToTransfer);

export default router;
