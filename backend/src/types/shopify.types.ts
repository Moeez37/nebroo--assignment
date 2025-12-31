// Shopify-related types

export interface Product {
  id: string;
  title: string;
  options: { name: string; values: string[] }[];
  variants: {
    id: string;
    title: string;
    price: string;
    inventoryQuantity: number;
    selectedOptions: { name: string; value: string }[];
  }[];
}

export interface DiscountAllocation {
  allocatedAmountSet: {
    shopMoney: {
      amount: string;
      currencyCode: string;
    };
  };
  discountApplication: {
    title?: string;
    code?: string;
    value?: {
      amount?: string;
      currencyCode?: string;
      percentage?: number;
    };
  };
}

export interface Order {
  id: string;
  name: string;
  tags: string[];
  totalPriceSet: {
    shopMoney: { amount: string; currencyCode: string };
  };
  lineItems: {
    id: string;
    title: string;
    quantity: number;
    originalUnitPriceSet: { shopMoney: { amount: string } };
    discountAllocations?: DiscountAllocation[];
  }[];
}

export interface CreateOrderInput {
  lineItems: Array<{ variantId: string; quantity: number }>;
  tags?: string[];
}

export interface ModifyOrderInput {
  orderId: string;
  lineItems?: Array<{ variantId: string; quantity: number }>;
  removeLineItems?: string[];
}

export interface DiscountInput {
  orderId: string;
  discountType: 'PERCENTAGE' | 'FIXED_AMOUNT';
  value: string;
  title?: string;
}

// Internal GraphQL response types
export interface UserError {
  field: string[];
  message: string;
}

export interface LineItemNode {
  id: string;
  title: string;
  currentQuantity?: number;
  quantity?: number;
  variant?: { id: string } | null;
  originalUnitPriceSet: { shopMoney: { amount: string } };
  discountAllocations?: Array<{
    allocatedAmountSet: {
      shopMoney: {
        amount: string;
        currencyCode: string;
      };
    };
    discountApplication: {
      title?: string;
      code?: string;
      value?: {
        amount?: string;
        currencyCode?: string;
        percentage?: number;
      };
    };
  }>;
}

export interface CalculatedLineItem {
  id: string;
  title: string;
  quantity: number;
  variant: { id: string } | null;
  originalUnitPriceSet: { shopMoney: { amount: string } };
  calculatedDiscountAllocations?: Array<{
    discountApplication: {
      id: string;
      description?: string;
      value?: {
        amount?: string;
        currencyCode?: string;
        percentage?: number;
      };
    };
  }>;
}

export interface OrderEditBeginResponse {
  orderEditBegin: {
    calculatedOrder: {
      id: string;
      lineItems: { edges: Array<{ node: CalculatedLineItem }> };
    };
    userErrors: UserError[];
  };
}

export interface OrderEditCommitResponse {
  orderEditCommit: {
    order: {
      id: string;
      name: string;
      tags: string[];
      currentTotalPriceSet: { shopMoney: { amount: string; currencyCode: string } };
      lineItems: { edges: Array<{ node: LineItemNode }> };
    };
    userErrors: UserError[];
  };
}

export interface OrderCreateResponse {
  orderCreate: {
    order: {
      id: string;
      name: string;
      tags: string[];
      totalPriceSet: { shopMoney: { amount: string; currencyCode: string } };
      lineItems: { edges: Array<{ node: LineItemNode }> };
    };
    userErrors: UserError[];
  };
}

export interface ProductsResponse {
  products: {
    edges: Array<{
      node: {
        id: string;
        title: string;
        options: Array<{ name: string; values: string[] }>;
        variants: {
          edges: Array<{
            node: {
              id: string;
              title: string;
              price: string;
              inventoryQuantity: number;
              selectedOptions: Array<{ name: string; value: string }>;
            };
          }>;
        };
      };
    }>;
  };
}

export interface OrdersByTagResponse {
  orders: {
    edges: Array<{
      node: {
        id: string;
        name: string;
        tags: string[];
        currentTotalPriceSet: { shopMoney: { amount: string; currencyCode: string } };
        lineItems: { edges: Array<{ node: LineItemNode }> };
      };
    }>;
  };
}

export interface OrderLineItemVariantsResponse {
  order: {
    lineItems: {
      edges: Array<{
        node: { id: string; variant: { id: string } | null };
      }>;
    };
  };
}

export interface OrderEditSetQuantityResponse {
  orderEditSetQuantity: {
    calculatedOrder: {
      lineItems: { edges: Array<{ node: CalculatedLineItem }> };
    };
    userErrors: UserError[];
  };
}

export interface OrderEditAddVariantResponse {
  orderEditAddVariant: {
    userErrors: UserError[];
  };
}

export interface OrderEditAddLineItemDiscountResponse {
  orderEditAddLineItemDiscount: {
    userErrors: UserError[];
  };
}


export interface OrderMarkAsPaidResponse {
  orderMarkAsPaid: { userErrors: UserError[] };
}

export interface RemoveDiscountInput {
  orderId: string;
  lineItemId: string;
  discountApplicationIndex: number;
}

export interface OrderEditRemoveDiscountResponse {
  orderEditRemoveDiscount: {
    calculatedOrder: { id: string };
    userErrors: UserError[];
  };
}

export interface OrderDeleteResponse {
  orderDelete: {
    deletedId: string | null;
    userErrors: UserError[];
  };
}

