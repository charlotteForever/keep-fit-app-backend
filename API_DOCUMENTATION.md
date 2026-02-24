# API Documentation

## Base URL

```
http://localhost:3000/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User

**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "nickname": "John Doe",
  "age": 25,
  "gender": "male",
  "height": 175,
  "weight": 70,
  "goalType": "lose_weight"
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "nickname": "John Doe",
    "age": 25,
    "gender": "male",
    "height": 175,
    "weight": 70,
    "goalType": "lose_weight",
    "createdAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Validation:**
- `email`: Valid email format, unique
- `password`: Minimum 6 characters
- `age`: Optional, integer
- `gender`: Optional, one of: "male", "female", "other"
- `height`: Optional, number (cm)
- `weight`: Optional, number (kg)
- `goalType`: Optional, one of: "lose_weight", "gain_muscle", "maintain", "improve_health"

---

### Login

**POST** `/auth/login`

Login with existing credentials.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "nickname": "John Doe"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:**
- `401 Unauthorized`: Invalid credentials

---

## User Endpoints

### Get Profile

**GET** `/user/profile`

Get current user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "nickname": "John Doe",
  "age": 25,
  "gender": "male",
  "height": 175,
  "weight": 70,
  "goalType": "lose_weight",
  "dietReference": {
    "fist": {
      "imageUrl": "https://...",
      "calibrated": true
    },
    "coin": {
      "imageUrl": "https://...",
      "diameterMm": 24
    }
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

---

### Update Profile

**PUT** `/user/profile`

Update user profile information.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "nickname": "Jane Doe",
  "age": 26,
  "gender": "female",
  "height": 165,
  "weight": 60,
  "goalType": "maintain"
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "nickname": "Jane Doe",
  "age": 26,
  "gender": "female",
  "height": 165,
  "weight": 60,
  "goalType": "maintain"
}
```

---

### Update Reference Objects

**PUT** `/user/reference`

Update diet reference objects (fist/coin for portion estimation).

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "dietReference": {
    "fist": {
      "imageUrl": "https://cdn.example.com/fist.jpg",
      "calibrated": true
    },
    "coin": {
      "imageUrl": "https://cdn.example.com/coin.jpg",
      "diameterMm": 24
    }
  }
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "dietReference": {
    "fist": {
      "imageUrl": "https://cdn.example.com/fist.jpg",
      "calibrated": true
    },
    "coin": {
      "imageUrl": "https://cdn.example.com/coin.jpg",
      "diameterMm": 24
    }
  }
}
```

---

## Diet Endpoints

### Get Upload URL

**POST** `/diet/upload`

Get a presigned URL for uploading an image.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "fileName": "meal-photo.jpg",
  "contentType": "image/jpeg"
}
```

**Response:** `200 OK`
```json
{
  "uploadUrl": "https://r2.cloudflarestorage.com/...",
  "fileUrl": "https://cdn.example.com/uploads/uuid-meal-photo.jpg"
}
```

**Usage:**
1. Call this endpoint to get upload URL
2. PUT the image file to `uploadUrl`
3. Use `fileUrl` in subsequent API calls

---

### Analyze Nutrition Label

**POST** `/diet/analyze/label`

Analyze a nutrition facts label using OCR.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "imageUrl": "https://cdn.example.com/uploads/label.jpg"
}
```

**Response:** `200 OK`
```json
{
  "confidence": 80,
  "nutrition": {
    "calories": 450,
    "protein": 12,
    "fat": 20,
    "carbohydrate": 55
  },
  "rawText": "能量：1884千焦\n蛋白质：12克\n脂肪：20克\n碳水化合物：55克"
}
```

**Errors:**
- `400 Bad Request`: OCR failed or confidence too low

---

### Analyze Food Photo

**POST** `/diet/analyze/photo`

Recognize food items in a photo using AI.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "imageUrl": "https://cdn.example.com/uploads/food.jpg",
  "referenceType": "fist"
}
```

**Response:** `200 OK`
```json
{
  "foods": [
    {
      "name": "炒鸡蛋",
      "probability": 0.95,
      "estimatedGrams": 120,
      "caloriesPer100g": 147
    },
    {
      "name": "米饭",
      "probability": 0.88,
      "estimatedGrams": 150,
      "caloriesPer100g": 116
    }
  ],
  "confidence": 0.95
}
```

---

### Create Diet Record

**POST** `/diet/record`

Create a new diet record.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body (Nutrition Label Mode):**
```json
{
  "mode": "nutrition_label",
  "status": "confirmed",
  "mealType": "breakfast",
  "images": [
    { "url": "https://cdn.example.com/uploads/label.jpg" }
  ],
  "nutritionPer100g": {
    "calories": 450,
    "protein": 12,
    "fat": 20,
    "carbohydrate": 55
  },
  "consumedGrams": 80,
  "total": {
    "calories": 360,
    "protein": 9.6,
    "fat": 16,
    "carbohydrate": 44
  },
  "source": "nutrition_label_ocr"
}
```

**Request Body (Reference Photo Mode):**
```json
{
  "mode": "reference_photo",
  "status": "confirmed",
  "mealType": "lunch",
  "images": [
    { "url": "https://cdn.example.com/uploads/food.jpg" }
  ],
  "items": [
    {
      "name": "炒鸡蛋",
      "grams": 120,
      "calories": 176,
      "source": "ai"
    },
    {
      "name": "米饭",
      "grams": 150,
      "calories": 174,
      "source": "ai"
    }
  ],
  "total": {
    "calories": 350,
    "protein": 15
  },
  "reference": {
    "type": "fist",
    "presentInImage": true
  }
}
```

**Request Body (Quick Mode):**
```json
{
  "mode": "quick",
  "status": "pending",
  "mealType": "dinner",
  "images": [
    { "url": "https://cdn.example.com/uploads/quick.jpg" }
  ],
  "items": [],
  "total": {
    "calories": 0
  }
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "diet",
  "date": "2024-01-01",
  "valueJson": { /* record data */ },
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:00:00.000Z"
}
```

---

### Update Diet Record

**PUT** `/diet/record/:id`

Update an existing diet record.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "confirmed",
  "items": [
    {
      "name": "炒鸡蛋",
      "grams": 150,
      "calories": 220,
      "source": "manual"
    }
  ],
  "total": {
    "calories": 220
  }
}
```

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "userId": "uuid",
  "type": "diet",
  "date": "2024-01-01",
  "valueJson": { /* updated record data */ },
  "createdAt": "2024-01-01T12:00:00.000Z",
  "updatedAt": "2024-01-01T12:30:00.000Z"
}
```

---

### Get Diet Records

**GET** `/diet/records`

Get diet records for the current user.

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `startDate` (optional): ISO date string (e.g., "2024-01-01")
- `endDate` (optional): ISO date string (e.g., "2024-01-31")

**Example:**
```
GET /diet/records?startDate=2024-01-01&endDate=2024-01-31
```

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "type": "diet",
    "date": "2024-01-01",
    "valueJson": {
      "mode": "nutrition_label",
      "status": "confirmed",
      "mealType": "breakfast",
      "total": {
        "calories": 360
      }
    },
    "createdAt": "2024-01-01T08:00:00.000Z",
    "updatedAt": "2024-01-01T08:00:00.000Z"
  }
]
```

---

### Delete Diet Record

**DELETE** `/diet/record/:id`

Delete a diet record.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "success": true
}
```

**Errors:**
- `404 Not Found`: Record not found or doesn't belong to user

---

## Dashboard Endpoints

### Get Dashboard

**GET** `/dashboard`

Get today's dashboard data.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "date": "2024-01-01",
  "calories": {
    "current": 1200,
    "goal": 2000,
    "percentage": 60
  },
  "protein": {
    "current": 45,
    "goal": 80,
    "percentage": 56
  },
  "workout": {
    "minutes": 0,
    "goal": 30
  },
  "score": 0,
  "aiRecommendation": "今天的热量摄入偏低，记得按时吃饭哦！",
  "recentRecords": [
    {
      "id": "uuid",
      "valueJson": {
        "mealType": "breakfast",
        "total": { "calories": 360 }
      }
    }
  ]
}
```

---

### Get Weekly Trend

**GET** `/dashboard/trend/weekly`

Get weekly trend data (last 7 days).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "period": "week",
  "data": [
    {
      "date": "2024-01-01",
      "calories": 1800,
      "protein": 75,
      "workout": 30,
      "score": 85
    },
    {
      "date": "2024-01-02",
      "calories": 2100,
      "protein": 80,
      "workout": 45,
      "score": 90
    }
  ]
}
```

---

### Get Monthly Trend

**GET** `/dashboard/trend/monthly`

Get monthly trend data (last 30 days).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "period": "month",
  "data": [
    {
      "date": "2024-01-01",
      "calories": 1800,
      "protein": 75,
      "workout": 30,
      "score": 85
    }
  ]
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["email must be an email", "password must be longer than or equal to 6 characters"],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Record not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. In production, consider:
- 100 requests per 15 minutes per IP
- 1000 requests per day per user

---

## CORS

CORS is enabled for all origins in development. In production, configure specific origins in `main.ts`.

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "nickname": "Test User"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Dashboard (replace TOKEN)
```bash
curl -X GET http://localhost:3000/api/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Postman Collection

Import this collection to test all endpoints:

1. Create a new collection in Postman
2. Add environment variable `baseUrl` = `http://localhost:3000/api`
3. Add environment variable `token` (will be set after login)
4. Import the endpoints above

---

## WebSocket Support

Not currently implemented. Future versions may include:
- Real-time dashboard updates
- Live AI recommendations
- Social features

---

## API Versioning

Current version: v1 (implicit)

Future versions will use URL versioning:
- `/api/v1/...`
- `/api/v2/...`
