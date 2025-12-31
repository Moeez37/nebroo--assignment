import { config } from '../config/credentials';
import { GET_PRODUCTS_QUERY } from '../graphql/queries/products';
import { GET_ORDERS_BY_TAG_QUERY } from '../graphql/queries/orders';
import { ORDER_CREATE_MUTATION } from '../graphql/mutations/orderCreate';
import { ORDER_EDIT_ADD_LINE_ITEM_DISCOUNT_MUTATION } from '../graphql/mutations/orderDiscount';
import { ORDER_EDIT_REMOVE_DISCOUNT_MUTATION } from '../graphql/mutations/orderRemoveDiscount';
import { ORDER_DELETE_MUTATION } from '../graphql/mutations/orderDelete';
import {
  Product,
  Order,
  CreateOrderInput,
  ModifyOrderInput,
  DiscountInput,
  RemoveDiscountInput,
  OrderCreateResponse,
  ProductsResponse,
  OrdersByTagResponse,
  OrderEditAddLineItemDiscountResponse,
  OrderEditRemoveDiscountResponse,
  OrderDeleteResponse,
} from '../types';
import {
  client,
  checkUserErrors,
  mapLineItems,
  buildOrder,
  beginOrderEdit,
  commitOrderEdit,
  getOrderLineItemVariants,
  removeLineItem,
  addLineItem,
  markOrderAsPaid,
  calculateDiscountValue,
} from '../utils';

export type { Product, Order, CreateOrderInput, ModifyOrderInput, DiscountInput, RemoveDiscountInput };

export async function getProducts(): Promise<Product[]> {
  try {
    const response = await client.request<ProductsResponse>(GET_PRODUCTS_QUERY, { first: 50 });
    return response.products.edges.map((edge) => ({
      id: edge.node.id,
      title: edge.node.title,
      options: edge.node.options || [],
      variants: edge.node.variants.edges.map((v) => ({
        id: v.node.id,
        title: v.node.title,
        price: v.node.price,
        inventoryQuantity: v.node.inventoryQuantity,
        selectedOptions: v.node.selectedOptions || [],
      })),
    }));
  } catch (error) {
    console.error('Error fetching products:', error);
    throw new Error('Failed to fetch products from Shopify');
  }
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  try {
    const response = await client.request<OrderCreateResponse>(ORDER_CREATE_MUTATION, {
      order: {
        lineItems: input.lineItems,
        tags: [config.user.username, ...(input.tags || [])],
      },
      options: null,
    });

    checkUserErrors(response.orderCreate.userErrors, 'orderCreate');
    await markOrderAsPaid(response.orderCreate.order.id);

    const lineItems = mapLineItems(response.orderCreate.order.lineItems.edges);
    return buildOrder(
      response.orderCreate.order.id,
      response.orderCreate.order.name,
      response.orderCreate.order.tags,
      response.orderCreate.order.totalPriceSet,
      lineItems
    );
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}

export async function modifyOrder(input: ModifyOrderInput): Promise<Order> {
  try {
    const { calculatedOrderId, calculatedLineItems } = await beginOrderEdit(input.orderId);
    let currentLineItems = calculatedLineItems;

    if (input.removeLineItems?.length) {
      const variantMap = await getOrderLineItemVariants(input.orderId);
      for (const removeItemId of input.removeLineItems) {
        const variantId = variantMap.get(removeItemId);
        if (!variantId) {
          throw new Error(`Line item ${removeItemId} does not have a variant ID`);
        }

        const matchingItem = currentLineItems.find(
          (item) => item.variant?.id === variantId && item.quantity > 0
        );

        if (!matchingItem) {
          throw new Error(`Line item ${removeItemId} not found or already removed`);
        }

        currentLineItems = await removeLineItem(calculatedOrderId, matchingItem.id);
      }
    }

    if (input.lineItems?.length) {
      for (const item of input.lineItems) {
        await addLineItem(calculatedOrderId, item.variantId, item.quantity);
      }
    }

    return await commitOrderEdit(calculatedOrderId);
  } catch (error) {
    console.error('Error modifying order:', error);
    throw error;
  }
}

export async function applyDiscount(input: DiscountInput): Promise<Order> {
  try {
    const { calculatedOrderId, calculatedLineItems } = await beginOrderEdit(input.orderId);

    if (calculatedLineItems.length === 0) {
      throw new Error('Order has no line items');
    }

    const totalSubtotal = calculatedLineItems.reduce(
      (sum, item) => sum + parseFloat(item.originalUnitPriceSet.shopMoney.amount) * item.quantity,
      0
    );

    for (const lineItem of calculatedLineItems) {
      const lineItemValue = parseFloat(lineItem.originalUnitPriceSet.shopMoney.amount) * lineItem.quantity;
      const discount = {
        description: input.title || 'Discount',
        ...calculateDiscountValue(input.discountType, input.value, lineItemValue, totalSubtotal),
      };

      const response = await client.request<OrderEditAddLineItemDiscountResponse>(
        ORDER_EDIT_ADD_LINE_ITEM_DISCOUNT_MUTATION,
        { id: calculatedOrderId, lineItemId: lineItem.id, discount }
      );

      checkUserErrors(response.orderEditAddLineItemDiscount.userErrors, 'orderEditAddLineItemDiscount');
    }

    return await commitOrderEdit(calculatedOrderId);
  } catch (error) {
    console.error('Error applying discount:', error);
    throw error;
  }
}

export async function removeDiscount(input: RemoveDiscountInput): Promise<Order> {
  try {
    const variantMap = await getOrderLineItemVariants(input.orderId);
    const variantId = variantMap.get(input.lineItemId);

    if (!variantId) {
      throw new Error(`Line item ${input.lineItemId} does not have a variant ID`);
    }

    const { calculatedOrderId, calculatedLineItems } = await beginOrderEdit(input.orderId);
    const calculatedLineItem = calculatedLineItems.find((item) => item.variant?.id === variantId);

    if (!calculatedLineItem) {
      throw new Error(`Line item with variant ${variantId} not found in calculated order`);
    }

    if (!calculatedLineItem.calculatedDiscountAllocations?.length) {
      throw new Error(`No discounts found on line item ${input.lineItemId}`);
    }

    const discountCount = calculatedLineItem.calculatedDiscountAllocations.length;
    let discountApplicationId: string;

    if (input.discountApplicationIndex >= 0 && input.discountApplicationIndex < discountCount) {
      discountApplicationId =
        calculatedLineItem.calculatedDiscountAllocations[input.discountApplicationIndex].discountApplication.id;
    } else {
      if (discountCount === 1) {
        discountApplicationId = calculatedLineItem.calculatedDiscountAllocations[0].discountApplication.id;
      } else {
        throw new Error(
          `Discount index ${input.discountApplicationIndex} is out of range. Found ${discountCount} discount(s) on this line item. Valid indices are 0-${discountCount - 1}.`
        );
      }
    }

    const response = await client.request<OrderEditRemoveDiscountResponse>(
      ORDER_EDIT_REMOVE_DISCOUNT_MUTATION,
      { id: calculatedOrderId, discountApplicationId }
    );

    checkUserErrors(response.orderEditRemoveDiscount.userErrors, 'orderEditRemoveDiscount');
    return await commitOrderEdit(calculatedOrderId);
  } catch (error) {
    console.error('Error removing discount:', error);
    throw error;
  }
}

export async function deleteOrder(orderId: string): Promise<string> {
  try {
    const response = await client.request<OrderDeleteResponse>(ORDER_DELETE_MUTATION, { orderId });

    if (response.orderDelete.userErrors.length > 0) {
      const errors = response.orderDelete.userErrors.map((e) => e.message).join(', ');
      throw new Error(`Failed to delete order: ${errors}`);
    }

    const deletedId = response.orderDelete.deletedId || orderId;
    console.log(`Successfully deleted order: ${deletedId}`);
    return deletedId;
  } catch (error) {
    console.error(`Error deleting order ${orderId}:`, error);
    throw error;
  }
}

export async function getOrdersByTag(tag: string): Promise<Order[]> {
  try {
    const response = await client.request<OrdersByTagResponse>(GET_ORDERS_BY_TAG_QUERY, {
      first: 50,
      query: `tag:${tag}`,
    });

    return response.orders.edges.map((edge) =>
      buildOrder(
        edge.node.id,
        edge.node.name,
        edge.node.tags,
        edge.node.currentTotalPriceSet,
        mapLineItems(edge.node.lineItems.edges)
      )
    );
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw new Error('Failed to fetch orders from Shopify');
  }
}
