import { Router } from 'express';
import ordersRoutes from './orders.routes';
import productsRoutes from './products.routes';

const router = Router();

// Mount v1 routes
router.use('/orders', ordersRoutes);
router.use('/products', productsRoutes);

export default router;

