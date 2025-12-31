export const ORDER_EDIT_REMOVE_DISCOUNT_MUTATION = `
  mutation OrderEditRemoveDiscount($id: ID!, $discountApplicationId: ID!) {
    orderEditRemoveDiscount(id: $id, discountApplicationId: $discountApplicationId) {
      calculatedOrder {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

