import { Request, Response } from 'express';
import {
  createOrder,
  modifyOrder,
  applyDiscount,
  removeDiscount,
  getOrdersByTag,
  deleteOrder,
} from '../services/shopify';
import { sendOrderCreatedEvent, sendOrderModifiedEvent } from '../services/klaviyo';
import { config } from '../config/credentials';
import {
  CreateOrderRequest,
  ModifyOrderRequest,
  OrderModificationType,
  ModifyOrderInput,
  DiscountInput,
} from '../types';
import { asyncHandler } from '../middleware';

export class OrdersController {
  /**
   * GET /api/v1/orders
   * Fetch all orders with username tag
   */
  getOrders = asyncHandler(async (req: Request, res: Response) => {
    const orders = await getOrdersByTag(config.user.username);
    res.json(orders);
  });

  /**
   * POST /api/v1/orders
   * Create a new order
   */
  createOrder = asyncHandler(async (req: Request, res: Response) => {
    const input: CreateOrderRequest = req.body;
    const order = await createOrder({
      lineItems: input.lineItems,
      tags: input.tags,
    });

    // Send Klaviyo event (non-blocking)
    sendOrderCreatedEvent(order.id, order).catch((klaviyoError) => {
      console.error('Failed to send Klaviyo event, but order was created:', klaviyoError);
    });

    res.status(201).json(order);
  });

  /**
   * PATCH /api/v1/orders/:id
   * Modify an existing order
   */
  modifyOrder = asyncHandler(async (req: Request, res: Response) => {
    const orderId = decodeURIComponent(req.params.id);
    const input: ModifyOrderRequest = req.body;
    const { action, ...actionData } = input;

    let modifiedOrder;
    let modificationType: OrderModificationType = 'add-item';

    if (action === 'apply-discount') {
      modificationType = 'discount';
      const discountInput: DiscountInput = {
        orderId,
        discountType: actionData.discountType || 'PERCENTAGE',
        value: actionData.value!,
        title: actionData.title,
      };
      modifiedOrder = await applyDiscount(discountInput);
    } else if (action === 'remove-discount') {
      modificationType = 'discount';
      if (!actionData.lineItemId || actionData.discountApplicationIndex === undefined) {
        throw new Error('lineItemId and discountApplicationIndex are required for remove-discount action');
      }
      modifiedOrder = await removeDiscount({
        orderId,
        lineItemId: actionData.lineItemId,
        discountApplicationIndex: actionData.discountApplicationIndex,
      });
    } else if (action === 'remove-item') {
      modificationType = 'remove-item';
      const modifyInput: ModifyOrderInput = {
        orderId,
        removeLineItems: [actionData.lineItemId!],
      };
      modifiedOrder = await modifyOrder(modifyInput);
    } else if (action === 'add-item') {
      modificationType = 'add-item';
      const modifyInput: ModifyOrderInput = {
        orderId,
        lineItems: [
          {
            variantId: actionData.variantId!,
            quantity: actionData.quantity || 1,
          },
        ],
      };
      modifiedOrder = await modifyOrder(modifyInput);
    }

    // Send Klaviyo event (non-blocking)
    sendOrderModifiedEvent(orderId, modificationType, modifiedOrder).catch((klaviyoError) => {
      console.error('Failed to send Klaviyo event, but order was modified:', klaviyoError);
    });

    res.json(modifiedOrder);
  });

  /**
   * DELETE /api/v1/orders/:id
   * Delete an order
   */
  deleteOrder = asyncHandler(async (req: Request, res: Response) => {
    const orderId = decodeURIComponent(req.params.id);
    const deletedId = await deleteOrder(orderId);
    res.json({ success: true, deletedId, message: 'Order deleted successfully' });
  });
}

export const ordersController = new OrdersController();

