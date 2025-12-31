import { Router } from 'express';
import { ordersController } from '../../controllers';
import { validateCreateOrder, validateModifyOrder } from '../../middleware';

const router = Router();

/**
 * @route   GET /api/v1/orders
 * @desc    Get all orders with username tag
 * @access  Public
 */
router.get('/', ordersController.getOrders);

/**
 * @route   POST /api/v1/orders
 * @desc    Create a new order
 * @access  Public
 */
router.post('/', validateCreateOrder, ordersController.createOrder);

/**
 * @route   PATCH /api/v1/orders/:id
 * @desc    Modify an existing order (add item, remove item, or apply discount)
 * @access  Public
 */
router.patch('/:id', validateModifyOrder, ordersController.modifyOrder);

/**
 * @route   DELETE /api/v1/orders/:id
 * @desc    Delete an order
 * @access  Public
 */
router.delete('/:id', ordersController.deleteOrder);

export default router;

