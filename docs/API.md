# API Reference

## Base URL

- **Development:** `http://localhost:3000/api/v1`
- **Production:** `http://<your-server>:3000/api/v1`

## Authentication

All endpoints except `/auth/register` and `/auth/login` require a valid JWT token.

### Headers

```
Authorization: Bearer <token>
Content-Type: application/json
```

---

## Auth Endpoints

### Register

Create a new user account.

```http
POST /auth/register
```

**Request Body:**
```json
{
  "username": "string (3-50 chars)",
  "password": "string (8-100 chars)",
  "confirmPassword": "string (must match password)"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": "abc123"
}
```

**Errors:**
- `400` - Validation failed
- `409` - Username already exists

---

### Login

Authenticate and get a JWT token.

```http
POST /auth/login
```

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response (200):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "userId": "abc123"
}
```

**Errors:**
- `401` - Invalid credentials

---

### Get Current User

Get the authenticated user's profile.

```http
GET /auth/me
```

**Response (200):**
```json
{
  "id": "abc123",
  "username": "john",
  "settings": { ... },
  "createdAt": "2025-01-15T10:30:00Z"
}
```

---

## Habits Endpoints

### List Habits

Get all non-archived habits for the current user.

```http
GET /habits
```

**Response (200):**
```json
[
  {
    "id": "habit123",
    "name": "Exercise",
    "description": "30 minutes of activity",
    "icon": "dumbbell",
    "color": "#7c3aed",
    "category": "health",
    "frequency": "daily",
    "targetDays": [0, 1, 2, 3, 4, 5, 6],
    "isArchived": false,
    "sortOrder": 0,
    "createdAt": "2025-01-15T10:30:00Z"
  }
]
```

---

### Create Habit

```http
POST /habits
```

**Request Body:**
```json
{
  "name": "string (required, 1-100 chars)",
  "description": "string (optional, max 500)",
  "icon": "string (optional)",
  "color": "string (optional, hex color)",
  "category": "health | productivity | personal | fitness | mindfulness | other",
  "frequency": "daily | weekly | custom",
  "targetDays": [0, 1, 2, 3, 4, 5, 6],
  "reminderTime": "HH:mm (optional)"
}
```

---

### Update Habit

```http
PATCH /habits/:id
```

**Request Body:** Same as create, all fields optional.

---

### Delete (Archive) Habit

```http
DELETE /habits/:id
```

**Response (200):**
```json
{ "success": true }
```

---

### Get Habit Entries

Get completion entries for a habit.

```http
GET /habits/:id/entries?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
```

**Response (200):**
```json
[
  {
    "id": "entry123",
    "habitId": "habit123",
    "date": "2025-01-15",
    "completed": true,
    "notes": "Great workout!"
  }
]
```

---

### Create/Update Habit Entry

Toggle habit completion for a date.

```http
POST /habits/entries
```

**Request Body:**
```json
{
  "habitId": "habit123",
  "date": "2025-01-15",
  "completed": true,
  "notes": "string (optional)"
}
```

---

## Health Endpoints

### List Health Metrics

```http
GET /health?type=weight&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&limit=100
```

**Query Parameters:**
- `type` - Filter by metric type
- `startDate` - Start date filter
- `endDate` - End date filter
- `limit` - Max results (default 100)

**Response (200):**
```json
[
  {
    "id": "metric123",
    "type": "weight",
    "value": 175.5,
    "unit": "lbs",
    "date": "2025-01-15",
    "notes": null
  }
]
```

---

### Get Latest Metrics

Get the most recent value for each metric type.

```http
GET /health/latest
```

**Response (200):**
```json
{
  "weight": { "id": "...", "value": 175.5, "date": "2025-01-15" },
  "sleep_hours": { "id": "...", "value": 7.5, "date": "2025-01-15" },
  "energy_level": null
}
```

---

### Log Health Metric

```http
POST /health
```

**Request Body:**
```json
{
  "type": "weight | sleep_hours | sleep_quality | steps | exercise_minutes | heart_rate | blood_pressure | energy_level",
  "value": 175.5,
  "secondaryValue": 80,
  "unit": "lbs",
  "date": "2025-01-15",
  "time": "08:30",
  "notes": "string (optional)"
}
```

---

## Journal Endpoints

### List Journal Entries

```http
GET /journal?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&limit=30
```

---

### Get Entry by Date

```http
GET /journal/date/2025-01-15
```

**Response (200):** Journal entry object or `null`

---

### Create Journal Entry

```http
POST /journal
```

**Request Body:**
```json
{
  "date": "2025-01-15",
  "content": "Today was a good day...",
  "mood": 4,
  "moodNote": "Feeling productive",
  "tags": ["work", "productive"],
  "weatherNote": "Sunny",
  "location": "Home"
}
```

**Errors:**
- `409` - Entry already exists for this date

---

### Update Journal Entry

```http
PATCH /journal/:id
```

---

### Get Mood History

```http
GET /journal/moods?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
```

**Response (200):**
```json
[
  { "date": "2025-01-15", "mood": 4, "moodNote": "Productive" },
  { "date": "2025-01-14", "mood": 3, "moodNote": null }
]
```

---

## Consumption Endpoints

### Get Today's Summary

```http
GET /consumption/today
```

**Response (200):**
```json
{
  "water": 48,
  "coffee": 16,
  "alcohol": 0,
  "entries": [...],
  "goals": [
    { "type": "water", "dailyTarget": 64, "isActive": true },
    { "type": "coffee", "dailyLimit": 24, "isActive": true }
  ]
}
```

---

### Quick Add Consumption

```http
POST /consumption
```

**Request Body:**
```json
{
  "type": "water | coffee | alcohol",
  "amount": 8,
  "subtype": "espresso (optional)",
  "notes": "string (optional)"
}
```

---

### Delete Consumption Entry

```http
DELETE /consumption/:id
```

---

### Update Consumption Goal

```http
PUT /consumption/goals/:type
```

**Request Body:**
```json
{
  "type": "water",
  "dailyTarget": 64,
  "dailyLimit": null,
  "weeklyLimit": null,
  "isActive": true
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "details": { ... }
}
```

### Common Status Codes

| Code | Meaning |
|------|---------|
| `200` | Success |
| `400` | Validation error |
| `401` | Unauthorized (missing/invalid token) |
| `404` | Resource not found |
| `409` | Conflict (duplicate) |
| `500` | Server error |
