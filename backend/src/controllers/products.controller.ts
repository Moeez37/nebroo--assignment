import { Request, Response } from 'express';
import { getProducts } from '../services/shopify';
import { asyncHandler } from '../middleware';

export class ProductsController {
  /**
   * GET /api/v1/products
   * Fetch all products
   */
  getProducts = asyncHandler(async (req: Request, res: Response) => {
    const products = await getProducts();
    res.json(products);
  });
}

export const productsController = new ProductsController();

