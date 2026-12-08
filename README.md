# SwiftParcel: Courier Booking & Tracking System
ITUE301 Open-Book Practical Exam, Set A | 24DCE056

## Tech Stack
React (Vite), Express.js, MongoDB + Mongoose, jsonwebtoken, bcrypt, node-cache, Node.js EventEmitter

## How to Run

### MongoDB setup
1. Install MongoDB locally and start it (or create a free MongoDB Atlas cluster).
2. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`, `PORT`.
3. Seed hubs and the agent account: `cd backend && node seed.js`
   (agent login: agent@swift.com / agent123)

### Backend
```
cd backend
npm install
npm start        # or: node server.js
```
Runs on http://localhost:5000

### Frontend
```
cd frontend
cp .env.example .env     # set VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev
```

## Richardson Maturity Model
**Level 2.** The API models resources with nouns (`/parcels`, `/hubs`) and uses proper HTTP verbs (GET, POST, PATCH) with meaningful status codes (200, 201, 400, 401, 403, 404, 409).
It is not Level 3 because responses do not include hypermedia links (HATEOAS) that tell the client what actions it can take next.

## Bundle Size (Task 2)
| Build | Main JS bundle size |
|---|---|
| Before lazy loading (AgentPanel imported normally) | 277.52 kB (gzip: 86.76 kB) |
| After lazy loading (React.lazy + Suspense) | 278.37 kB (gzip: 87.20 kB) + 1.24 kB `AgentPanel` chunk |

After lazy loading, `AgentPanel` is emitted as a separate chunk (`1.24 kB`) and downloads only when `/agent` is opened.

## Cache Timing: GET /api/v1/hubs (Task 5)
| Run | MISS (ms) | HIT (ms) |
|---|---|---|
| 1 | 14.80 | 9.50 |
| 2 | 9.79 | 8.99 |
| 3 | 9.72 | 6.81 |
| **Average** | **11.44** | **8.43** |

A HIT is served straight from node-cache memory, so it skips the MongoDB query and is faster than a MISS (about 8.43 ms vs 11.44 ms on average).

## Scaling Analysis (Task 5d)
With 3 instances behind a load balancer, each instance has its own separate node-cache, so one instance can serve a stale hub list after an agent's PATCH clears the cache on a different instance. The in-process EventEmitter has the same problem: an event is handled only inside the instance that emitted it, so the notification is lost if that instance crashes or restarts, and the work can't be shared across instances. I would replace node-cache with a shared Redis cache so all instances see the same data and invalidation, and replace the EventEmitter with a message queue (RabbitMQ, or BullMQ on Redis) so jobs are durable and picked up by any worker. This keeps each API instance stateless, with no important state held in its own memory, so instances can be added or removed freely.
