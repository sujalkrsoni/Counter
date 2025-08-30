import { Router } from 'express';
import * as countController from "../controllers/counter.controller.js"

const router = Router();

// Define API routes
router.get('/', countController.getCount);
router.post('/inc', (req, res) => countController.increment(req, res, req.io));
router.post('/dec', (req, res) => countController.decrement(req, res, req.io));
router.post('/reset', (req, res) => countController.reset(req, res, req.io));

export default router;