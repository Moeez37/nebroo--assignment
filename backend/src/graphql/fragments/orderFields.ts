export const ORDER_FIELDS_FRAGMENT = `
  fragment OrderFields on Order {
    id
    name
    tags
    currentTotalPriceSet {
      shopMoney {
        amount
        currencyCode
      }
    }
    lineItems(first: 10) {
      edges {
        node {
          id
          title
          currentQuantity
          originalUnitPriceSet {
            shopMoney {
              amount
            }
          }
          discountAllocations {
            allocatedAmountSet {
              shopMoney {
                amount
                currencyCode
              }
            }
              discountApplication {
                ... on DiscountCodeApplication {
                  code
                  value {
                    ... on MoneyV2 {
                      amount
                      currencyCode
                    }
                    ... on PricingPercentageValue {
                      percentage
                    }
                  }
                }
                ... on ScriptDiscountApplication {
                  title
                  value {
                    ... on MoneyV2 {
                      amount
                      currencyCode
                    }
                    ... on PricingPercentageValue {
                      percentage
                    }
                  }
                }
                ... on AutomaticDiscountApplication {
                  title
                  value {
                    ... on MoneyV2 {
                      amount
                      currencyCode
                    }
                    ... on PricingPercentageValue {
                      percentage
                    }
                  }
                }
              }
          }
        }
      }
    }
  }
`;

