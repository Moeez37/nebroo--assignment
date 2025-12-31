import { GraphQLClient } from 'graphql-request';
import { config } from '../config/credentials';
import {
  ORDER_EDIT_BEGIN_MUTATION,
  ORDER_EDIT_COMMIT_MUTATION,
  ORDER_EDIT_SET_QUANTITY_MUTATION,
  ORDER_EDIT_ADD_VARIANT_MUTATION,
} from '../graphql/mutations/orderDiscount';
import {
  UserError,
  LineItemNode,
  CalculatedLineItem,
  Order,
  OrderEditBeginResponse,
  OrderEditCommitResponse,
  OrderEditSetQuantityResponse,
  OrderEditAddVariantResponse,
  OrderLineItemVariantsResponse,
  OrderMarkAsPaidResponse,
} from '../types';

const client = new GraphQLClient(config.shopify.graphqlEndpoint, {
  headers: {
    'X-Shopify-Access-Token': config.shopify.adminApiToken,
    'Content-Type': 'application/json',
  },
});

export function checkUserErrors(userErrors: UserError[], context: string): void {
  if (userErrors.length > 0) {
    const errors = userErrors.map((e) => e.message).join(', ');
    throw new Error(`Shopify API errors (${context}): ${errors}`);
  }
}

export function mapLineItems(edges: Array<{ node: LineItemNode }>): Order['lineItems'] {
  return edges
    .map((edge) => ({
      id: edge.node.id,
      title: edge.node.title,
      quantity: edge.node.currentQuantity ?? edge.node.quantity ?? 0,
      originalUnitPriceSet: edge.node.originalUnitPriceSet,
      discountAllocations: edge.node.discountAllocations?.map((discount) => ({
        allocatedAmountSet: discount.allocatedAmountSet,
        discountApplication: {
          ...discount.discountApplication,
          title: discount.discountApplication.title || discount.discountApplication.code || 'Discount',
        },
      })),
    }))
    .filter((item) => item.quantity > 0);
}

export function buildOrder(
  id: string,
  name: string,
  tags: string[],
  totalPriceSet: { shopMoney: { amount: string; currencyCode: string } },
  lineItems: Order['lineItems']
): Order {
  return { id, name, tags, totalPriceSet, lineItems };
}

export async function beginOrderEdit(orderId: string): Promise<{
  calculatedOrderId: string;
  calculatedLineItems: CalculatedLineItem[];
}> {
  const response = await client.request<OrderEditBeginResponse>(
    ORDER_EDIT_BEGIN_MUTATION,
    { id: orderId }
  );

  checkUserErrors(response.orderEditBegin.userErrors, 'orderEditBegin');

  const calculatedOrderId = response.orderEditBegin.calculatedOrder.id;
  const calculatedLineItems = response.orderEditBegin.calculatedOrder.lineItems.edges.map(
    (edge) => edge.node
  );

  return { calculatedOrderId, calculatedLineItems };
}

export async function commitOrderEdit(calculatedOrderId: string): Promise<Order> {
  const response = await client.request<OrderEditCommitResponse>(
    ORDER_EDIT_COMMIT_MUTATION,
    { id: calculatedOrderId }
  );

  checkUserErrors(response.orderEditCommit.userErrors, 'orderEditCommit');

  const { order } = response.orderEditCommit;
  const lineItems = mapLineItems(order.lineItems.edges);

  return buildOrder(
    order.id,
    order.name,
    order.tags,
    order.currentTotalPriceSet,
    lineItems
  );
}

export async function getOrderLineItemVariants(orderId: string): Promise<Map<string, string | null>> {
  const query = `query GetOrder($id: ID!) {
    order(id: $id) {
      lineItems(first: 10) {
        edges { node { id variant { id } } }
      }
    }
  }`;

  const response = await client.request<OrderLineItemVariantsResponse>(query, { id: orderId });
  const variantMap = new Map<string, string | null>();
  
  response.order.lineItems.edges.forEach((edge) => {
    variantMap.set(edge.node.id, edge.node.variant?.id ?? null);
  });

  return variantMap;
}

export async function removeLineItem(
  calculatedOrderId: string,
  calculatedLineItemId: string
): Promise<CalculatedLineItem[]> {
  const response = await client.request<OrderEditSetQuantityResponse>(
    ORDER_EDIT_SET_QUANTITY_MUTATION,
    { id: calculatedOrderId, lineItemId: calculatedLineItemId, quantity: 0 }
  );

  checkUserErrors(response.orderEditSetQuantity.userErrors, 'orderEditSetQuantity');
  return response.orderEditSetQuantity.calculatedOrder.lineItems.edges.map((edge) => edge.node);
}

export async function addLineItem(
  calculatedOrderId: string,
  variantId: string,
  quantity: number
): Promise<void> {
  const response = await client.request<OrderEditAddVariantResponse>(
    ORDER_EDIT_ADD_VARIANT_MUTATION,
    { id: calculatedOrderId, variantId, quantity }
  );

  checkUserErrors(response.orderEditAddVariant.userErrors, 'orderEditAddVariant');
}

export async function markOrderAsPaid(orderId: string): Promise<void> {
  const mutation = `mutation OrderMarkAsPaid($input: OrderMarkAsPaidInput!) {
    orderMarkAsPaid(input: $input) { userErrors { field message } }
  }`;

  try {
    const response = await client.request<OrderMarkAsPaidResponse>(mutation, { input: { id: orderId } });
    if (response.orderMarkAsPaid.userErrors.length > 0) {
      const errors = response.orderMarkAsPaid.userErrors.map((e) => e.message).join(', ');
      console.warn(`Warning: Could not mark order as paid: ${errors}`);
    }
  } catch (error) {
    console.error('Error marking order as paid:', error);
  }
}

export function calculateDiscountValue(
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT',
  value: string,
  lineItemValue: number,
  totalSubtotal: number
) {
  if (discountType === 'PERCENTAGE') {
    return { percentValue: parseFloat(value) };
  }
  const proportionalDiscount = (lineItemValue / totalSubtotal) * parseFloat(value);
  return { fixedValue: { amount: proportionalDiscount.toFixed(2), currencyCode: 'USD' } };
}

export { client };

