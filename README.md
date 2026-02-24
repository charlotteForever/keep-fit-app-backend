# Keep-Fit-App

AI-driven health management application helping users build sustainable diet, exercise, and sleep habits.

## Project Structure

This repository contains both frontend and backend:

- `keep-fit-app-backend/` - NestJS backend API
- `keep-fit-app-frontend/` - React Native + Expo mobile app

## Backend Setup

### Prerequisites

- Node.js 18+ (Note: Some dependencies require Node 20+, but will work with 18)
- PostgreSQL database
- Cloudflare R2 account (for image storage)
- Baidu OCR API credentials

### Installation

```bash
cd keep-fit-app-backend
npm install
```

### Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your credentials:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/keepfit"
JWT_SECRET="your-secret-key"
R2_ACCOUNT_ID="your-r2-account-id"
R2_ACCESS_KEY_ID="your-r2-access-key"
R2_SECRET_ACCESS_KEY="your-r2-secret-key"
R2_BUCKET_NAME="keepfit-uploads"
R2_PUBLIC_URL="https://your-bucket.r2.dev"
BAIDU_OCR_API_KEY="your-baidu-api-key"
BAIDU_OCR_SECRET_KEY="your-baidu-secret-key"
```

### Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Open Prisma Studio to view data
npm run prisma:studio
```

### Running the Backend

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

The API will be available at `http://localhost:3000`

## Frontend Setup

### Prerequisites

- Node.js 18+
- Expo CLI
- iOS Simulator (Mac) or Android Emulator

### Installation

```bash
cd keep-fit-app-frontend
npm install
```

### Configuration

Update `src/constants/config.ts` with your backend URL:

```typescript
export const API_BASE_URL = 'http://localhost:3000/api';
// For physical device testing, use your computer's IP:
// export const API_BASE_URL = 'http://192.168.1.x:3000/api';
```

### Running the Frontend

```bash
# Start Expo dev server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android
```

## Features

### Implemented (MVP)

✅ User authentication (register/login with JWT)
✅ User profile management
✅ Diet photo recognition with 3 modes:
  - Nutrition label OCR
  - Reference photo (with fist/coin)
  - Quick mode (pending records)
✅ Diet record CRUD operations
✅ Daily dashboard with calorie/protein tracking
✅ AI recommendations (basic)
✅ Weekly trend view

### Architecture

**Backend:**
- NestJS + TypeScript
- PostgreSQL + Prisma ORM
- JWT authentication
- Cloudflare R2 for image storage
- Baidu OCR for nutrition label recognition
- Baidu AI for food recognition

**Frontend:**
- React Native + Expo
- TypeScript
- Zustand (state management)
- React Query (data fetching)
- React Navigation
- Expo Camera
- MMKV (local storage)

### API Endpoints

**Authentication:**
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

**User:**
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `PUT /api/user/reference` - Update reference objects

**Diet:**
- `POST /api/diet/upload` - Get upload URL
- `POST /api/diet/analyze/label` - OCR nutrition label
- `POST /api/diet/analyze/photo` - Recognize food
- `POST /api/diet/record` - Create diet record
- `PUT /api/diet/record/:id` - Update record
- `GET /api/diet/records` - List records
- `DELETE /api/diet/record/:id` - Delete record

**Dashboard:**
- `GET /api/dashboard` - Get daily dashboard
- `GET /api/dashboard/trend/weekly` - Weekly trend
- `GET /api/dashboard/trend/monthly` - Monthly trend

## Database Schema

### Users Table
- Basic info: email, password, nickname, age, gender, height, weight
- Goal type: lose_weight, gain_muscle, maintain, improve_health
- Diet reference: fist/coin calibration data (JSONB)

### Health Records Table
- Flexible JSONB structure for diet/workout/sleep records
- Supports multiple record types with different schemas

### Daily State Table
- Aggregated daily metrics (calories, protein, workout minutes)
- Automatically updated when records are confirmed
- Used for fast dashboard rendering

## Development Notes

### Diet Photo Recognition Flow

1. **Nutrition Label Mode:**
   - User takes photo of nutrition facts table
   - OCR extracts calories, protein, fat, carbs per 100g
   - User inputs consumed grams
   - System calculates total nutrition
   - Saves as confirmed record

2. **Reference Photo Mode:**
   - User takes photo with fist/coin in frame
   - AI recognizes food items
   - System estimates portions using reference object
   - User can edit food names and grams
   - Saves as confirmed record

3. **Quick Mode:**
   - User takes quick photo
   - Saves as pending record
   - Can supplement details later
   - Recalculates when confirmed

### Key Design Decisions

- **JSONB for flexibility:** Health records use JSONB to support multiple data structures without schema changes
- **Daily state aggregation:** Pre-calculated daily totals for fast dashboard loading
- **Three-tier status:** pending → confirmed → deleted (soft delete support)
- **Reference object calibration:** One-time setup improves portion estimation accuracy
- **Offline-first drafts:** MMKV stores drafts locally before upload

## Testing

### Backend Testing

```bash
# Use Postman or curl to test APIs
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Frontend Testing

1. Start backend: `cd keep-fit-app-backend && npm run start:dev`
2. Start frontend: `cd keep-fit-app-frontend && npm start`
3. Test on simulator/emulator
4. Test camera permissions
5. Test photo upload flow
6. Test OCR recognition
7. Test record creation

## Troubleshooting

### Backend Issues

**Prisma Client not generated:**
```bash
npm run prisma:generate
```

**Database connection failed:**
- Check PostgreSQL is running
- Verify DATABASE_URL in .env
- Ensure database exists

**OCR/AI recognition fails:**
- Verify Baidu API credentials
- Check API quota/limits
- Ensure image is accessible

### Frontend Issues

**Metro bundler errors:**
```bash
# Clear cache
npx expo start -c
```

**Camera not working:**
- Check permissions in app.json
- Grant camera permissions on device
- Restart app after granting permissions

**API connection failed:**
- Verify backend is running
- Check API_BASE_URL in config.ts
- For physical device, use computer's IP address

## Next Steps

### Phase 2 Features (Planned)
- [ ] Workout tracking (gym, dance, hiking, climbing, running)
- [ ] Sleep tracking with energy prediction
- [ ] Advanced AI recommendations with LLM integration
- [ ] Weekly/monthly trend charts with Victory Native
- [ ] Reference object calibration flow
- [ ] Multi-language support

### Phase 3 Features (Planned)
- [ ] Social features (share progress)
- [ ] Meal planning
- [ ] Recipe suggestions
- [ ] Integration with fitness trackers
- [ ] Export data (CSV, PDF)

## License

MIT

## Contributors

Built with Claude Code
