import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';
import { CreateOrderRequest, ModifyOrderRequest } from '../types';

export const validateCreateOrder = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { lineItems } = req.body as CreateOrderRequest;

  if (!lineItems || !Array.isArray(lineItems) || lineItems.length === 0) {
    throw new AppError(400, 'lineItems array is required and must not be empty');
  }

  for (const item of lineItems) {
    if (!item.variantId || typeof item.variantId !== 'string') {
      throw new AppError(400, 'Each lineItem must have a valid variantId');
    }
    if (!item.quantity || typeof item.quantity !== 'number' || item.quantity <= 0) {
      throw new AppError(400, 'Each lineItem must have a valid quantity greater than 0');
    }
  }

  next();
};

export const validateModifyOrder = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { action, ...actionData } = req.body as ModifyOrderRequest;

  if (!action) {
    throw new AppError(400, 'action is required');
  }

  const validActions = ['apply-discount', 'remove-item', 'add-item', 'remove-discount'];
  if (!validActions.includes(action)) {
    throw new AppError(
      400,
      `Invalid action. Must be one of: ${validActions.join(', ')}`
    );
  }

  if (action === 'apply-discount') {
    if (!actionData.value) {
      throw new AppError(400, 'value is required for apply-discount action');
    }
    if (actionData.discountType && !['PERCENTAGE', 'FIXED_AMOUNT'].includes(actionData.discountType)) {
      throw new AppError(400, 'discountType must be PERCENTAGE or FIXED_AMOUNT');
    }
  } else if (action === 'remove-item') {
    if (!actionData.lineItemId) {
      throw new AppError(400, 'lineItemId is required for remove-item action');
    }
  } else if (action === 'add-item') {
    if (!actionData.variantId) {
      throw new AppError(400, 'variantId is required for add-item action');
    }
    if (actionData.quantity && (typeof actionData.quantity !== 'number' || actionData.quantity <= 0)) {
      throw new AppError(400, 'quantity must be a positive number for add-item action');
    }
  } else if (action === 'remove-discount') {
    if (!actionData.lineItemId) {
      throw new AppError(400, 'lineItemId is required for remove-discount action');
    }
    if (actionData.discountApplicationIndex === undefined || actionData.discountApplicationIndex === null) {
      throw new AppError(400, 'discountApplicationIndex is required for remove-discount action');
    }
    if (typeof actionData.discountApplicationIndex !== 'number' || actionData.discountApplicationIndex < 0) {
      throw new AppError(400, 'discountApplicationIndex must be a non-negative number');
    }
  }

  next();
};

