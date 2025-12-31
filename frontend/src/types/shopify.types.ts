// Shopify-related types (matching backend)

export interface Product {
  id: string;
  title: string;
  options: {
    name: string;
    values: string[];
  }[];
  variants: {
    id: string;
    title: string;
    price: string;
    inventoryQuantity: number;
    selectedOptions: {
      name: string;
      value: string;
    }[];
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
    shopMoney: {
      amount: string;
      currencyCode: string;
    };
  };
  lineItems: {
    id: string;
    title: string;
    quantity: number;
    originalUnitPriceSet: {
      shopMoney: {
        amount: string;
      };
    };
    discountAllocations?: DiscountAllocation[];
  }[];
}

