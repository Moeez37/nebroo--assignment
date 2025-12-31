import { Router } from 'express';
import { productsController } from '../../controllers';

const router = Router();

/**
 * @route   GET /api/v1/products
 * @desc    Get all products
 * @access  Public
 */
router.get('/', productsController.getProducts);

export default router;

