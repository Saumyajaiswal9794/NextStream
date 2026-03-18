# NextStream

High-performance streaming platform starter with Next.js 15 + Node.js live manifest service.

## Project Structure

```
nextstream/
├── frontend/                  # Next.js 15 app
│   ├── src/                   # Application code (pages, components, lib, models)
│   ├── public/                # Static assets
│   ├── next.config.mjs        # Next.js configuration
│   └── .env.local             # Frontend secrets and environment
│
├── backend/                   # Node.js + Express TypeScript service
│   ├── src/
│   │   ├── controllers/       # Controller logic (asyncHandler + ApiError)
│   │   ├── services/          # Twilio/SendGrid/Stripe/OpenAI/AssemblyAI clients
│   │   ├── routes/            # API route modules
│   │   ├── workers/           # Background worker logic
│   │   ├── utils/             # asyncHandler and ApiError
│   │   └── server.ts          # TS server entry point
│   ├── index.mjs              # Legacy entry point (kept for reference)
│   ├── lib/                   # Legacy utilities
│   └── .env.local             # Backend secrets and environment
│
├── .env.local                 # Root environment (applies to both)
├── package.json               # Workspace scripts
└── node_modules/              # Shared dependencies
```

## Stack

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js + Express + WebSocket (`ws`)
- **Data**: MongoDB Atlas (via Mongoose)
- **Auth**: NextAuth.js Credentials flow
- **Caching**: Optional Upstash Redis for live manifest TTL
- **CDN**: AWS CloudFront for HLS streaming

## Streaming Pipelines

- **Pipeline A (VOD)**: `.mp4 upload → S3 → MediaConvert (transcoding) → CloudFront`
- **Pipeline B (Live)**: `OBS (RTMP) → MediaLive → CloudFront + signed temporary manifest URLs`

## Key Features

- **Live Manifest Backend**: Generates signed temporary HLS URLs for CloudFront access control
- **Real-Time Updates**: WebSocket push `/ws/live` sends manifest snapshots every 5 seconds
- **MongoDB Live Channels**: Stores and manages live stream metadata; seeds defaults on first run
- **Health Checks**: `/health` endpoint reports database and channel count
- **Session Management**: NextAuth.js credentials-based admin authentication
- **Free-Tier Optimized**: Works with Upstash Redis and Atlas free tiers

## Environment Setup

### Root `.env.local` (workspace-level defaults)

```bash
# Database (shared by frontend and backend)
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/
MONGODB_DBNAME=nextstream
MONGODB_DNS_SERVERS=1.1.1.1,8.8.8.8

# Frontend (Next.js)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-long-secret-here
NEXTSTREAM_ADMIN_EMAIL=admin@nextstream.local
NEXTSTREAM_ADMIN_PASSWORD=dev-password
NEXT_PUBLIC_LIVE_WS_URL=ws://localhost:4001/ws/live

# Backend (Express live service)
BACKEND_PORT=4001
FRONTEND_ORIGIN=http://localhost:3000
CLOUD_FRONT_DOMAIN=https://example.cloudfront.net
LIVE_MANIFEST_SIGNING_SECRET=your-signing-secret
LIVE_MANIFEST_TTL_SECONDS=30
LIVE_PUSH_INTERVAL_MS=5000

# Optional: Upstash Redis free tier
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

### Folder-Level Overrides

- `frontend/.env.local`: Frontend-specific variables (overrides root)
- `backend/.env.local`: Backend-specific variables (overrides root)

## Scripts

Run from the workspace root:

```bash
# Install all dependencies (frontend + backend share node_modules)
npm install

# Run both frontend and backend concurrently (recommended for local dev)
npm run dev:full

# Run frontend only (Next.js on port 3000, requires backend running elsewhere)
npm run dev

# Run backend only (Express on port 4001)
npm run dev:backend

# Production build (frontend next.js -> .next/)
npm run build

# Start production server
npm run start        # Frontend only
npm run start:backend # Backend only
```

## Main Endpoints

### Frontend (Next.js)

- `http://localhost:3000/` — Home with trending/live content
- `http://localhost:3000/movies` — Movie carousel
- `http://localhost:3000/series` — Series carousel
- `http://localhost:3000/live-tv` — Live streams with real-time WebSocket manifest board
- `http://localhost:3000/auth/signin` — Sign in page
- `http://localhost:3000/watch/[id]` — Video player

### Backend (Express)

- `GET /health` — Health check including database and channel count
- `GET /api/live/channels` — Fetch all live channels with signed manifest URLs
- `POST /api/live/channels/:id/status` — Update channel status (`Started|Upcoming|Ended`) and trigger Twilio SMS when status becomes `Started`
- `ws://localhost:4001/ws/live` — WebSocket live manifest push (5s intervals)

### Backend Integrations (TypeScript)

- `POST /api/integrations/live/:id/status`
  - Update live stream status (`Started|Upcoming|Ended`)
  - Sends Twilio SMS when status changes to `Started`
- `POST /api/integrations/auth/post-registration-welcome`
  - Sends SendGrid transactional welcome email
  - Trigger this right after successful Auth.js registration
- `POST /api/integrations/billing/premium-checkout`
  - Creates Stripe Checkout subscription session for Premium tier
  - Returns `url` for redirect
- `POST /api/integrations/ai/live-summary`
  - Takes transcript text and returns concise live summary (OpenAI)
- `POST /api/integrations/subtitles/jobs`
  - Starts AssemblyAI subtitle generation job from S3 file URL
- `GET /api/integrations/subtitles/jobs/:transcriptId`
  - Reads AssemblyAI job status/result

## Required API Keys

Set these in `.env.local` and/or `backend/.env.local`:

- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_FROM_NUMBER`
- `SENDGRID_API_KEY`
- `SENDGRID_FROM_EMAIL`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `NEXTSTREAM_PREMIUM_PRICE_ID`
- `NEXTSTREAM_APP_BASE_URL`
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `ASSEMBLYAI_API_KEY`
- `ASSEMBLYAI_WEBHOOK_URL`

## How Live Streaming Works

1. **OBS Setup**: Configure OBS with RTMP Server pointing to MediaLive input
2. **MediaLive Output**: Outputs HLS stream to S3 or HTTP origin
3. **Backend Manifest Generation**: Every 5 seconds, the backend:
   - Queries MongoDB for active live channels
   - Generates signed CloudFront URLs (30s TTL) using HMAC-SHA256
   - Pushes snapshot to all WebSocket clients
4. **Frontend Rendering**: Live TV page receives updates in real-time:
   - Displays channel title, status, stream key
   - Shows signed manifest URL and expiry countdown
   - Renders connection status (Connected/Disconnected)
5. **Player Integration**: Replace manifest URL in your video player (Video.js, Mux.js, LiveKit)

## Free-Tier Roadmap

- ✅ MongoDB Atlas free tier (512 MB)
- ✅ Next.js on Vercel (free)
- ✅ Upstash Redis REST API free tier
- ⏳ AWS MediaLive free tier ($0.50/hour, ~$4/day 24/7)
- ⏳ AWS MediaConvert (pay per minute, ~$0.0075/min)
- ⏳ CloudFront (first 1 TB/month egress free)

## Database Schema

### Live Channels (MongoDB)

```javascript
{
  _id: ObjectId,
  id: "channel-1",           // External reference ID
  title: "Livestream Title",
  streamKey: "ns_live_...",  // Used in manifest path construction
  status: "Started|Upcoming|Ended",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Content (Video metadata)

```javascript
{
  _id: ObjectId,
  type: "MOVIE|SERIES|LIVE",
  title: "Title",
  slug: "url-slug",
  description: "...",
  genres: ["Action", "Sci-Fi"],
  year: 2026,
  posterUrl: "https://...",
  backdropUrl: "https://...",
  trailerUrl: "https://...",
  videoSource: "https://hls.../manifest.m3u8",
  // Type-specific payloads (movie, series, live)
  featuredScore: 95,
  timestamps...
}
```

## Troubleshooting

### Build Warnings

- **"Multiple lockfiles detected"**: Resolved with `outputFileTracingRoot` in `frontend/next.config.mjs`
- **"ESLint plugin not found"**: Root config re-exports `frontend/eslint.config.mjs`

### Database

- **"MONGODB_URI not set"**: Backend falls back to in-memory defaults; set it in `.env.local`
- **Connection timeout**: Increase DNS timeout or add `MONGODB_DNS_SERVERS=8.8.8.8`

### WebSocket

- **"Connection failed"**: Ensure backend running on port 4001; check `FRONTEND_ORIGIN` CORS setting
- **No manifest updates**: Check `/health` endpoint for database status

## Next Steps

1. **Seed Live Content**: Use `backend/seed.mjs` or admin API to create Content/LiveChannel records
2. **Integrate Media Servers**: Wire OBS → MediaLive → S3/HTTP origin
3. **Add Video Player**: Integrate Video.js, Mux, or LiveKit for HLS playback
4. **Authentication**: Restrict admin endpoints with `useSession()` checks
5. **Monitoring**: Add logging and observability (e.g., Sentry, Datadog)

---

Built with ❤️ for high-performance streaming at scale.
