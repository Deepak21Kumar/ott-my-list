# My List Service - OTT Platform

A high-performance backend service for managing user's favorite movies and TV shows in an OTT (Over-The-Top) platform. This service provides RESTful APIs for adding, removing, and listing items in a user's personalized list.

## Features

- **Add to My List**: Add movies or TV shows to a user's list (prevents duplicates)
- **Remove from My List**: Remove items from a user's list
- **List My Items**: Retrieve paginated list of items with enriched content data
- **High Performance**: Optimized with Redis caching for sub-10ms response times
- **Comprehensive Testing**: Full integration test coverage
- **Scalable Architecture**: Built with NestJS and MongoDB

## Tech Stack

- **Framework**: NestJS (Node.js)
- **Language**: TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Cache**: Redis (ioredis)
- **Testing**: Jest with Supertest
- **API Documentation**: Swagger/OpenAPI

## Prerequisites

- Node.js 18+ and npm
- MongoDB 7+
- Redis 7+ (optional, service degrades gracefully if unavailable)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ott-my-list-service
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` file with your configuration:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/ott-platform
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Running the Application

### Development Mode

```bash
npm run start:dev
```

The application will be available at `http://localhost:3000`

### Production Mode

```bash
npm run build
npm run start:prod
```

### Using Docker Compose

```bash
docker-compose up -d
```

This will start:
- MongoDB on port 27017
- Redis on port 6379
- Application on port 3000

## Seeding Initial Data

To populate the database with sample data (users, movies, TV shows, and list items):

```bash
npm run seed
```

This will create:
- 5 sample movies
- 5 sample TV shows
- 3 sample users
- Sample list items for users

## API Endpoints

### Base URL
```
http://localhost:3000/api
```

### Authentication
The service uses a mock authentication system. Include the `x-user-id` header in requests:
```
x-user-id: user-1
```

### Endpoints

#### 1. Add to My List
```
POST /api/my-list
Content-Type: application/json

{
  "contentId": "movie-1",
  "contentType": "movie"
}
```

**Response:**
```json
{
  "message": "Item added to list successfully"
}
```

**Status Codes:**
- 201: Item added successfully
- 409: Item already exists in the list
- 404: Content not found
- 400: Validation error

#### 2. Remove from My List
```
DELETE /api/my-list/:contentId
```

**Response:**
```json
{
  "message": "Item removed from list successfully"
}
```

**Status Codes:**
- 200: Item removed successfully
- 404: Item not found in the list

#### 3. List My Items
```
GET /api/my-list?page=1&limit=20
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 20, max: 100)

**Response:**
```json
{
  "items": [
    {
      "contentId": "movie-1",
      "contentType": "movie",
      "addedAt": "2024-01-15T10:30:00.000Z",
      "title": "The Dark Knight",
      "description": "Batman faces the Joker...",
      "genres": ["Action", "Drama"]
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 20,
  "totalPages": 1
}
```

**Status Codes:**
- 200: List retrieved successfully

## API Documentation

Swagger documentation is available at:
```
http://localhost:3000/api/docs
```

## Testing

### Run Unit Tests
```bash
npm run test
```

### Run E2E Tests
```bash
npm run test:e2e
```

**Note**: E2E tests require MongoDB and Redis to be running. You can use Docker Compose to start them:
```bash
docker-compose up -d mongodb redis
npm run test:e2e
```

### Run Tests with Coverage
```bash
npm run test:cov
```

## Design Decisions

### Performance Optimization

1. **Redis Caching**: The "List My Items" endpoint uses Redis caching with a 5-minute TTL to achieve sub-10ms response times. Cache keys are invalidated when items are added or removed.

2. **Database Indexing**: 
   - Unique compound index on `(userId, contentId)` for MyList collection to prevent duplicates and enable fast lookups
   - Index on `userId` and `addedAt` for efficient pagination queries
   - Unique indexes on content IDs for fast content verification

3. **Efficient Queries**:
   - Uses `lean()` queries for faster MongoDB operations
   - Batch fetches content data using `$in` operator
   - Uses Map data structures for O(1) content lookups during enrichment

4. **Pagination**: Implemented at the database level using `skip()` and `limit()` to avoid loading all data into memory.

### Scalability Considerations

1. **Horizontal Scaling**: The service is stateless and can be scaled horizontally behind a load balancer.

2. **Database Sharding**: The schema design supports sharding by `userId` if needed in the future.

3. **Cache Strategy**: Redis caching can be distributed across multiple Redis instances using Redis Cluster.

4. **Connection Pooling**: Mongoose handles connection pooling automatically, optimizing database connections.

### Architecture

1. **Modular Design**: Code is organized into clear modules (schemas, services, controllers, DTOs) following NestJS best practices.

2. **Separation of Concerns**: Business logic is in services, data access in schemas, and HTTP handling in controllers.

3. **Error Handling**: Proper HTTP status codes and error messages for all scenarios.

4. **Validation**: Input validation using class-validator DTOs to ensure data integrity.

5. **Type Safety**: Full TypeScript support with proper typing throughout the application.

## Assumptions

1. **User Authentication**: Assumed basic user authentication is in place. The service uses a mock middleware that extracts `userId` from the `x-user-id` header. In production, this would be replaced with JWT token validation.

2. **Content Management**: Assumed movies and TV shows are managed by another service. This service only verifies content existence before adding to lists.

3. **Content Types**: Only two content types are supported: `movie` and `tvshow`. The system can be extended to support more types.

4. **Redis Availability**: The service degrades gracefully if Redis is unavailable. Caching is optional and doesn't break functionality.

5. **Database**: MongoDB is used as the primary database. The service can be adapted to use other databases if needed.

## Project Structure

```
ott-my-list-service/
├── src/
│   ├── controllers/       # HTTP request handlers
│   ├── services/          # Business logic
│   ├── schemas/           # MongoDB schemas
│   ├── dto/               # Data transfer objects
│   ├── types/             # TypeScript type definitions
│   ├── middleware/        # Express middleware
│   ├── app.module.ts      # Root module
│   └── main.ts            # Application entry point
├── test/                  # E2E tests
├── scripts/               # Utility scripts (seeding)
├── .github/workflows/     # CI/CD configuration
├── docker-compose.yml     # Docker Compose setup
├── Dockerfile            # Docker image definition
└── README.md             # This file
```

## Deployment

### Environment Variables for Production

Ensure the following environment variables are set:
- `PORT`: Server port (default: 3000)
- `MONGODB_URI`: MongoDB connection string
- `REDIS_HOST`: Redis host (default: localhost)
- `REDIS_PORT`: Redis port (default: 6379)

### Docker Deployment

```bash
docker build -t ott-my-list-service .
docker run -p 3000:3000 \
  -e MONGODB_URI=mongodb://your-mongodb:27017/ott-platform \
  -e REDIS_HOST=your-redis \
  ott-my-list-service
```

### CI/CD

The project includes GitHub Actions workflow (`.github/workflows/ci.yml`) that:
- Runs linter
- Executes unit tests
- Executes E2E tests
- Builds the application
- Uploads build artifacts

## Monitoring and Logging

For production deployment, consider adding:
- Application performance monitoring (APM)
- Structured logging (Winston, Pino)
- Health check endpoints
- Metrics collection (Prometheus)

## Future Enhancements

1. Real JWT-based authentication
2. Rate limiting
3. Request/response logging
4. Health check endpoints
5. Metrics and monitoring
6. Support for more content types
7. Bulk operations (add/remove multiple items)
8. List sharing between users
9. List sorting and filtering options

## License

UNLICENSED

## Author

Built as part of OTT platform backend services.

