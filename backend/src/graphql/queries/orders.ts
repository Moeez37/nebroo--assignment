import { ORDER_FIELDS_FRAGMENT } from '../fragments/orderFields';

export const GET_ORDERS_BY_TAG_QUERY = `
  ${ORDER_FIELDS_FRAGMENT}
  query GetOrdersByTag($first: Int!, $query: String!) {
    orders(first: $first, query: $query) {
      edges {
        node {
          ...OrderFields
        }
      }
    }
  }
`;

