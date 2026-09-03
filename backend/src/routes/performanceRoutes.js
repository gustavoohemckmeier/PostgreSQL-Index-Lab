import { Router } from 'express';
import * as performanceController from '../controllers/performanceController.js';

const router = Router();

router.get('/scenarios', performanceController.listPerformanceScenarios);
router.post('/scenarios/:key/run', performanceController.runPerformanceScenario);

export default router;
