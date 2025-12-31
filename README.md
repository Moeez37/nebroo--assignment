# Order Management System

A full-stack order management application that integrates with Shopify Admin GraphQL API and Klaviyo for order tracking and event management.

## Table of Contents

- [Estimated Time to Complete](#estimated-time-to-complete)
- [Architectural Decisions and Technology Choices](#architectural-decisions-and-technology-choices)
- [Data Flow](#data-flow-between-frontend-shopify-and-klaviyo)
- [Assumptions Made](#assumptions-made)
- [Production Scalability](#how-the-solution-could-scale-in-production)
- [Local Setup Instructions](#instructions-to-run-the-project-locally)
- [Features](#features)
- [Project Structure](#project-structure)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Error Handling](#error-handling)

## Estimated Time to Complete

**Total Development Time: ~8-12 hours**

Breakdown:
- **Backend Architecture & Setup**: 2 hours
  - API versioning structure
  - Service layer organization
  - Type definitions
  - GraphQL integration setup

- **Frontend Architecture & Setup**: 2 hours
  - Feature-based folder structure
  - Shared component library
  - State management with hooks
  - API client setup

- **Core Features Implementation**: 3 hours
  - Product listing and selection
  - Order creation
  - Order modification (discounts, add/remove items)
  - Order deletion
  - Order listing with filters

- **Integration & Testing**: 1-2 hours
  - Shopify GraphQL API integration
  - Klaviyo event tracking
  - Error handling
  - Edge case resolution

## Architectural Decisions and Technology Choices

### Backend Architecture

#### **Technology Stack**
- **Node.js + Express**: Lightweight, fast, and well-suited for API development
- **TypeScript**: Type safety, better IDE support, reduced runtime errors
- **GraphQL Request**: Simple GraphQL client for Shopify Admin API
- **Axios**: Reliable HTTP client for Klaviyo REST API

#### **Key Architectural Decisions**

1. **API Versioning (`/api/v1/`)**
   - **Rationale**: Enables backward compatibility and gradual migration
   - **Benefit**: Can introduce breaking changes in v2 without affecting existing clients
   - **Implementation**: All routes under `routes/v1/` directory

2. **Service Layer Pattern**
   - **Rationale**: Separates business logic from HTTP handling
   - **Structure**:
     ```
     Controllers → Services → External APIs
     ```
   - **Benefits**: 
     - Testable business logic
     - Reusable service functions
     - Clear separation of concerns

3. **Helper Functions Extraction**
   - **Rationale**: Follows DRY and KISS principles
   - **Location**: `utils/` folder for reusable utilities
   - **Benefits**: 
     - Reduced code duplication
     - Easier maintenance
     - Better testability

4. **Centralized Type Definitions**
   - **Rationale**: Single source of truth for types
   - **Location**: `types/` folder
   - **Benefits**: 
     - Type consistency across codebase
     - Easier refactoring
     - Better IDE autocomplete

5. **GraphQL Query/Mutation Organization**
   - **Rationale**: Keeps GraphQL operations separate and reusable
   - **Structure**: `graphql/queries/` and `graphql/mutations/`
   - **Benefits**: 
     - Easy to find and modify queries
     - Reusable fragments
     - Version control friendly

### Frontend Architecture

#### **Technology Stack**
- **React 18**: Modern UI library with hooks
- **TypeScript**: Type safety and better developer experience
- **Vite**: Fast build tool and dev server
- **Axios**: HTTP client with interceptors

#### **Key Architectural Decisions**

1. **Feature-Based Architecture**
   - **Rationale**: Scales better than component-based structure
   - **Structure**:
     ```
     features/
       products/
         components/
         hooks/
         services/
       orders/
         components/
         hooks/
         services/
     ```
   - **Benefits**:
     - Self-contained features
     - Easy to locate related code
     - Supports team collaboration
     - Clear feature boundaries

2. **Shared Component Library**
   - **Rationale**: DRY principle and design consistency
   - **Location**: `shared/components/ui/`
   - **Components**: Button, Card, Loading, ErrorMessage, SuccessMessage
   - **Benefits**:
     - Consistent UI/UX
     - Reduced duplication
     - Easy to update design system

3. **Layout Components Separation**
   - **Rationale**: Reusable layout structure
   - **Location**: `layout/` folder
   - **Components**: Header, Navigation, Layout
   - **Benefits**:
     - Consistent page structure
     - Easy to modify navigation
     - Separation of layout from business logic

4. **API Client with Interceptors**
   - **Rationale**: Centralized error handling and request/response transformation
   - **Location**: `shared/services/apiClient.ts`
   - **Benefits**:
     - Consistent error handling
     - Automatic error transformation
     - Easy to add auth tokens, logging, etc.

5. **Custom Hooks for Data Fetching**
   - **Rationale**: Reusable data fetching logic with loading/error states
   - **Pattern**: `useProducts()`, `useOrders()`
   - **Benefits**:
     - Consistent data fetching pattern
     - Built-in loading/error states
     - Easy to add caching, refetching, etc.

6. **Type Safety Throughout**
   - **Rationale**: Catch errors at compile time
   - **Implementation**: Shared types in `shared/types/`
   - **Benefits**:
     - Fewer runtime errors
     - Better IDE support
     - Self-documenting code

## Data Flow Between Frontend, Shopify, and Klaviyo

### System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      React Frontend                          │
│                    (Port 5173)                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Products   │  │    Orders    │  │   Modify     │      │
│  │   Feature    │  │   Feature    │  │   Feature    │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                  │
│                    HTTP Requests                             │
│                    /api/v1/*                                │
└────────────────────────────┼──────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────┐
│                   Express Backend                            │
│                    (Port 3000)                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              API Routes (v1)                          │  │
│  │  /api/v1/products  /api/v1/orders                     │  │
│  └──────────────────────┬─────────────────────────────────┘  │
│                         │                                      │
│         ┌───────────────┼───────────────┐                     │
│         │               │               │                     │
│         ▼               ▼               ▼                     │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐               │
│  │ Shopify  │    │ Klaviyo  │    │  Username│               │
│  │ Service  │    │ Service  │    │  Tagging │               │
│  └────┬─────┘    └────┬─────┘    └──────────┘               │
└───────┼───────────────┼──────────────────────────────────────┘
        │               │
        │               │
        ▼               ▼
┌──────────────┐  ┌──────────────┐
│   Shopify    │  │   Klaviyo    │
│ Admin API    │  │     API      │
│  (GraphQL)   │  │    (REST)    │
└──────────────┘  └──────────────┘
```

### Detailed Data Flow

#### 1. **Product Listing Flow**
```
Frontend (ProductList)
  → useProducts() hook
    → productsApi.getAll()
      → HTTP GET /api/v1/products
        → Backend (ProductsController)
          → shopify.getProducts()
            → Shopify GraphQL Query
              → Returns: Products with variants
                → Backend transforms data
                  → Returns to Frontend
                    → Display in ProductCard components
```

#### 2. **Order Creation Flow**
```
Frontend (OrderForm)
  → User adds items to cart
    → ordersApi.create(orderData)
      → HTTP POST /api/v1/orders
        → Backend (OrdersController)
          → shopify.createOrder()
            → Shopify GraphQL Mutation (orderCreate)
              → Order created in Shopify
                → shopify.markOrderAsPaid()
                  → Order marked as paid
                    → klaviyo.sendOrderCreatedEvent()
                      → Klaviyo REST API POST
                        → Event tracked in Klaviyo
                          → Returns order to Frontend
                            → Display success message
                              → Navigate to Orders view
```

#### 3. **Order Modification Flow (Discount Application)**
```
Frontend (OrderModify)
  → User applies discount
    → ordersApi.modify(orderId, modifications)
      → HTTP PATCH /api/v1/orders/:id
        → Backend (OrdersController)
          → shopify.applyDiscount()
            → shopify.beginOrderEdit()
              → Shopify GraphQL Mutation (orderEditBegin)
                → For each line item:
                  → shopify.orderEditAddLineItemDiscount()
                    → Shopify GraphQL Mutation
                      → Discount applied
                        → shopify.commitOrderEdit()
                          → Shopify GraphQL Mutation (orderEditCommit)
                            → Order updated
                              → klaviyo.sendOrderModifiedEvent()
                                → Klaviyo REST API POST
                                  → Event tracked
                                    → Returns updated order
                                      → Frontend refreshes view
```

#### 4. **Order Listing Flow**
```
Frontend (OrderList)
  → useOrders() hook
    → ordersApi.getAll()
      → HTTP GET /api/v1/orders
        → Backend (OrdersController)
          → shopify.getOrdersByTag(username)
            → Shopify GraphQL Query
              → Returns: Orders filtered by username tag
                → Backend transforms data
                  → Returns to Frontend
                    → Display in OrderList component
```

#### 5. **Order Deletion Flow**
```
Frontend (OrderList)
  → User clicks delete
    → Confirmation dialog
      → ordersApi.delete(orderId)
        → HTTP DELETE /api/v1/orders/:id
          → Backend (OrdersController)
            → shopify.deleteOrder()
              → Shopify GraphQL Mutation (orderDelete)
                → Order deleted from Shopify
                  → Returns success
                    → Frontend refetches orders
                      → Updated list displayed
```

### Key Integration Points

1. **Shopify Integration**
   - **Protocol**: GraphQL (Admin API)
   - **Authentication**: Admin API Token in headers
   - **Operations**: Queries (products, orders) and Mutations (create, modify, delete)
   - **Order Edit Workflow**: Begin → Modify → Commit pattern

2. **Klaviyo Integration**
   - **Protocol**: REST API
   - **Authentication**: Private API Key in headers
   - **Events**: Order Created, Order Modified
   - **Deduplication**: Unique event IDs prevent duplicate events

3. **Username Tagging**
   - **Source**: Derived from USER_EMAIL environment variable
   - **Purpose**: Filter orders by user
   - **Implementation**: Automatically added to all orders by backend

## Assumptions Made

### Business Logic Assumptions

1. **Single User System**
   - Assumes one user per instance (username from environment variable)
   - Orders are filtered by username tag
   - No multi-user authentication required

2. **Order Payment Status**
   - All created orders are automatically marked as paid
   - No payment processing integration needed
   - Assumes orders are created for testing/demo purposes

3. **Discount Application**
   - Fixed amount discounts are proportionally distributed across all line items
   - Percentage discounts apply to each line item individually
   - Discounts can be applied multiple times (stacking not explicitly prevented)

4. **Product Variants**
   - Assumes products have variants with inventory tracking
   - "Title" option is filtered out as it's a Shopify internal field
   - Variant selection is required before adding to cart

5. **Order Modification**
   - Order edits use Shopify's calculated order system
   - Line items are matched by variant ID (not line item ID) during modifications
   - Discount removal uses discount application index

### Technical Assumptions

1. **Environment Setup**
   - Shopify development store with Admin API access
   - Klaviyo account with API keys
   - Node.js 18+ installed
   - All environment variables properly configured

2. **API Limitations**
   - Shopify GraphQL API rate limits are not explicitly handled (assumes reasonable usage)
   - Klaviyo API rate limits not explicitly handled
   - No retry logic for failed API calls (assumes reliable network)

3. **Data Consistency**
   - Assumes Shopify data is the source of truth
   - No local database for caching or persistence
   - Frontend state is ephemeral (refreshes on navigation)

4. **Error Handling**
   - User-friendly error messages displayed in UI
   - No detailed error logging infrastructure
   - Assumes errors are transient and can be retried manually

5. **Scalability**
   - Current implementation handles small to medium order volumes
   - No pagination for product/order lists (assumes < 50 items)
   - No caching layer (assumes real-time data is required)

## How the Solution Could Scale in Production

### Current Architecture Strengths

✅ **API Versioning**: Ready for backward-compatible changes  
✅ **Type Safety**: Reduces runtime errors at scale  
✅ **Feature-Based Frontend**: Supports team collaboration  
✅ **Service Layer**: Business logic separated from HTTP  
✅ **Modular Structure**: Easy to extend and maintain  

### Scaling Strategies

#### 1. **Horizontal Scaling**

**Backend Scaling**
- **Load Balancing**: Deploy multiple backend instances behind a load balancer
- **Stateless Design**: Current architecture is stateless (no session storage)
- **Containerization**: Docker containers for consistent deployments
- **Orchestration**: Kubernetes for auto-scaling based on load

**Frontend Scaling**
- **CDN Distribution**: Serve static assets via CDN (Vercel, Netlify, Cloudflare)
- **Edge Caching**: Cache API responses at edge locations
- **Code Splitting**: Already supported by Vite (can be optimized further)

#### 2. **Database Integration**

**Current State**: No database (direct Shopify API calls)

**Production Enhancement**:
```typescript
// Add database layer for:
- Order history caching
- Product catalog caching
- User preferences
- Event deduplication tracking
- Analytics data
```

**Database Options**:
- **PostgreSQL**: Relational data (orders, users, products)
- **Redis**: Caching layer (products, order lists)
- **MongoDB**: Document store for flexible schemas

#### 3. **Caching Strategy**

**Product Data Caching**
```typescript
// Cache products for 5-10 minutes
- Redis cache with TTL
- Invalidate on product updates
- Reduces Shopify API calls
```

**Order Data Caching**
```typescript
// Cache user orders for 1-2 minutes
- Short TTL for real-time accuracy
- Invalidate on order modifications
- Reduce API load
```

**Implementation**:
- Redis for fast in-memory caching
- Cache-aside pattern
- Automatic invalidation on mutations

#### 4. **Message Queue for Async Operations**

**Current State**: Synchronous Klaviyo event sending

**Production Enhancement**:
```typescript
// Use message queue (RabbitMQ, AWS SQS, Redis Queue)
- Decouple Klaviyo events from order operations
- Retry failed events automatically
- Dead letter queue for failed events
- Better error handling
```

**Benefits**:
- Non-blocking order operations
- Automatic retries with exponential backoff
- Better reliability
- Event replay capability

#### 5. **API Rate Limiting & Throttling**

**Shopify API**
```typescript
// Implement rate limit handling
- Track API call quotas
- Queue requests when limit reached
- Exponential backoff on rate limit errors
- Request batching where possible
```

**Klaviyo API**
```typescript
// Similar rate limit handling
- Queue events during high load
- Batch events when possible
- Respect API quotas
```

#### 6. **Monitoring & Observability**

**Logging**
```typescript
// Structured logging (Winston, Pino)
- Request/response logging
- Error tracking
- Performance metrics
- Integration with log aggregation (Datadog, New Relic)
```

**Metrics**
```typescript
// Application metrics
- API response times
- Error rates
- Shopify/Klaviyo API call counts
- Order creation/modification rates
- Cache hit rates
```

**Error Tracking**
```typescript
// Error monitoring (Sentry, Rollbar)
- Real-time error alerts
- Error grouping and analysis
- Stack trace tracking
- User impact assessment
```

#### 7. **Authentication & Authorization**

**Current State**: Single user (environment variable)

**Production Enhancement**:
```typescript
// Multi-user support
- JWT-based authentication
- OAuth integration (Shopify OAuth)
- Role-based access control (RBAC)
- User session management
- API key management for service accounts
```

#### 8. **Testing Infrastructure**

**Current State**: Manual testing

**Production Enhancement**:
```typescript
// Comprehensive test suite
- Unit tests (Jest, Vitest)
- Integration tests (API endpoints)
- E2E tests (Playwright, Cypress)
- Mock external APIs
- Test coverage reporting
```

#### 9. **CI/CD Pipeline**

**Deployment Automation**:
```yaml
# GitHub Actions / GitLab CI
- Automated testing on PR
- Build and deploy on merge
- Environment-specific deployments
- Rollback capabilities
- Health checks
```

#### 10. **Performance Optimization**

**Frontend**:
- Code splitting by route
- Lazy loading components
- Image optimization
- Bundle size optimization
- Service worker for offline support

**Backend**:
- Connection pooling
- Database query optimization
- Response compression
- HTTP/2 support
- GraphQL query optimization

#### 11. **Security Enhancements**

**Production Security**:
- HTTPS only
- API rate limiting per user
- Input validation and sanitization
- SQL injection prevention (when DB added)
- XSS protection
- CSRF tokens
- Security headers (Helmet.js)
- Secrets management (AWS Secrets Manager, HashiCorp Vault)

#### 12. **Disaster Recovery**

**Backup Strategy**:
- Database backups (when implemented)
- Configuration backups
- Event log persistence
- Recovery procedures documented

**High Availability**:
- Multi-region deployment
- Database replication
- Failover mechanisms
- Health check endpoints

### Scaling Roadmap

**Phase 1 (Immediate)**
- Add Redis caching
- Implement message queue for Klaviyo
- Add structured logging
- Set up error tracking

**Phase 2 (Short-term)**
- Database integration
- Authentication system
- Rate limiting
- Monitoring dashboard

**Phase 3 (Long-term)**
- Multi-region deployment
- Advanced caching strategies
- Comprehensive testing
- Performance optimization

## Instructions to Run the Project Locally

### Prerequisites

- **Node.js** 18+ and npm/pnpm installed
- **Shopify** development store with Admin API access
- **Klaviyo** account with API keys
- **Git** for cloning the repository

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd assesment-nebroo
```

### Step 2: Backend Setup

1. **Navigate to backend directory**:
```bash
cd backend
```

2. **Install dependencies**:
```bash
npm install
# or
pnpm install
```

3. **Create `.env` file**:
```bash
# Create .env file in backend directory
touch .env
```

4. **Configure environment variables** in `.env`:
```env
SHOPIFY_STORE_URL=your-store.myshopify.com
SHOPIFY_ADMIN_API_TOKEN=your_admin_api_token
KLAVIYO_PUBLIC_KEY=your_klaviyo_public_key
KLAVIYO_PRIVATE_KEY=your_klaviyo_private_key
USER_EMAIL=your-email@example.com
USERNAME=your-username
PORT=3000
```

**Getting Shopify Credentials**:
- Go to Shopify Admin → Settings → Apps and sales channels
- Create a custom app or use existing app
- Generate Admin API access token
- Copy store URL (e.g., `your-store.myshopify.com`)

**Getting Klaviyo Credentials**:
- Go to Klaviyo → Account → Settings → API Keys
- Copy Public Key and Private Key

5. **Start the backend server**:
```bash
npm run dev
```

Backend will run on `http://localhost:3000`

**Verify backend is running**:
```bash
curl http://localhost:3000/health
# Should return: {"status":"ok"}
```

### Step 3: Frontend Setup

1. **Open a new terminal** and navigate to frontend directory:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
# or
pnpm install
```

3. **Create `.env` file** (optional, defaults work for local dev):
```bash
# Create .env file in frontend directory
touch .env
```

4. **Configure environment variables** in `.env`:
```env
VITE_API_URL=http://localhost:3000/api/v1
```

**Note**: If not set, defaults to `http://localhost:3000/api/v1`

5. **Start the frontend development server**:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

### Step 4: Access the Application

1. **Open your browser** and navigate to:
```
http://localhost:5173
```

2. **You should see**:
   - Order Management System header
   - Navigation tabs (Products, Orders)
   - Products view with product cards

### Step 5: Test the Application

#### Test Product Listing
1. Click on "Products" tab
2. You should see products from your Shopify store
3. Select product options and add items to order

#### Test Order Creation
1. Add items to order from Products view
2. Click "Create Order" button
3. Order should be created and you'll be redirected to Orders view

#### Test Order Modification
1. Go to Orders view
2. Click "Modify Order" on any order
3. Try applying a discount, adding items, or removing items

#### Test Order Deletion
1. Go to Orders view
2. Click "Delete Order" on any order
3. Confirm deletion
4. Order should be removed from the list

### Troubleshooting

#### Backend Issues

**Error: Missing required Shopify credentials**
- Check that `.env` file exists in `backend/` directory
- Verify all Shopify environment variables are set
- Ensure no typos in variable names

**Error: Missing required Klaviyo credentials**
- Check that `.env` file exists in `backend/` directory
- Verify all Klaviyo environment variables are set

**Port 3000 already in use**:
```bash
# Change PORT in .env file
PORT=3001
```

**CORS errors**:
- Ensure backend CORS is configured for `http://localhost:5173`
- Check backend is running before starting frontend

#### Frontend Issues

**Cannot connect to backend**:
- Verify backend is running on `http://localhost:3000`
- Check `VITE_API_URL` in frontend `.env` matches backend URL
- Check browser console for CORS errors

**Products not loading**:
- Check backend logs for Shopify API errors
- Verify Shopify credentials are correct
- Check network tab in browser DevTools

**Orders not loading**:
- Verify username tag is set correctly in backend `.env`
- Check that orders exist in Shopify with the username tag
- Check backend logs for errors

### Development Scripts

#### Backend Scripts
```bash
npm run dev    # Start development server with hot reload
npm run build  # Build for production
npm start      # Start production server
```

#### Frontend Scripts
```bash
npm run dev     # Start development server
npm run build   # Build for production
npm run preview # Preview production build
```

### Project Structure

```
assesment-nebroo/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration (credentials, env)
│   │   ├── constants/       # Application constants
│   │   ├── controllers/     # Request handlers
│   │   ├── graphql/         # GraphQL queries & mutations
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API route definitions
│   │   │   └── v1/         # Version 1 routes
│   │   ├── services/        # External service integrations
│   │   ├── types/           # TypeScript type definitions
│   │   ├── utils/           # Helper functions
│   │   └── index.ts         # Application entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/             # App component
│   │   ├── config/          # Configuration
│   │   ├── features/        # Feature modules
│   │   │   ├── products/   # Products feature
│   │   │   └── orders/     # Orders feature
│   │   ├── layout/          # Layout components
│   │   ├── shared/          # Shared utilities
│   │   │   ├── components/ # UI components
│   │   │   ├── services/   # API client
│   │   │   ├── types/      # Type definitions
│   │   │   └── utils/      # Utilities
│   │   ├── types/           # Type definitions
│   │   └── main.tsx         # Entry point
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Features

### Core Functionality
- **Product Management**: Browse and select products with variants
- **Order Creation**: Create orders with multiple line items
- **Order Modification**: 
  - Apply discounts (percentage or fixed amount)
  - Add items to existing orders
  - Remove items from orders
  - Remove applied discounts
- **Order Deletion**: Delete entire orders
- **Order Listing**: View all orders filtered by user
- **Klaviyo Integration**: Automatic event tracking for order lifecycle

### Discount Management
- Apply percentage discounts to orders
- Apply fixed amount discounts (proportionally distributed across line items)
- Remove discounts with visual indicators
- Discount tags only display when discount value > 0

## API Documentation

### Base URL
All API endpoints are versioned: `http://localhost:3000/api/v1`

### Endpoints

#### Products
- **GET** `/api/v1/products`
  - Fetch all products with variants from Shopify
  - Returns: Array of products with variants, pricing, and inventory

#### Orders
- **GET** `/api/v1/orders`
  - Fetch all orders filtered by username tag
  - Returns: Array of orders with line items and discounts

- **POST** `/api/v1/orders`
  - Create a new order
  - Body:
    ```json
    {
      "lineItems": [
        { "variantId": "gid://shopify/ProductVariant/123", "quantity": 2 }
      ],
      "tags": ["optional", "tags"]
    }
    ```
  - Automatically adds username tag and marks order as paid
  - Sends "Order Created" event to Klaviyo

- **PATCH** `/api/v1/orders/:id`
  - Modify an existing order
  - Actions: `apply-discount`, `remove-discount`, `add-item`, `remove-item`

- **DELETE** `/api/v1/orders/:id`
  - Delete an order
  - Returns: Success message with deleted order ID

#### Health Check
- **GET** `/health`
  - Health check endpoint
  - Returns: `{ status: 'ok' }`

## Security

### Frontend Security
- **No Credentials**: Frontend never contains API keys or tokens
- **Backend Proxy**: All external API calls go through backend
- **Environment Variables**: Only non-sensitive configuration

### Backend Security
- **Environment Variables**: All credentials in `.env` (not committed)
- **CORS**: Configured to allow only frontend origin
- **Input Validation**: All inputs validated before processing
- **Username Tagging**: Backend automatically adds username (frontend cannot modify)

## Error Handling

### Backend Error Handling
- Centralized error handling middleware
- User-friendly error messages
- Proper HTTP status codes
- Error logging for debugging

### Frontend Error Handling
- User-friendly error messages
- Loading states for async operations
- Success notifications
- Error boundary handling

## License

ISC
