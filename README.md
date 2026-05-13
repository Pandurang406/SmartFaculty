# Smart Faculty Workload Allocation System
### Greedy Scheduling Algorithm | Node.js + React + MongoDB/JSON

---

## What This Project Does

This system automatically assigns subjects to faculty members using a **Greedy Algorithm**.

Given a list of faculty (with expertise and availability) and subjects (with credit weight and required expertise), the algorithm:
1. Sorts subjects by credits (highest first — this is the "priority")
2. For each subject, finds all eligible faculty (matching expertise, free at that time, load not exceeded)
3. Picks the faculty with the **minimum current load** (greedy choice)
4. Marks any subject with no eligible faculty as **unassigned**

---

## Folder Structure

```
smart-faculty-system/
│
├── backend/
│   ├── server.js                    ← Express server entry point
│   ├── .env                         ← Config (MongoDB URI, port, storage mode)
│   ├── package.json
│   │
│   ├── algorithm/
│   │   └── greedyAllocator.js       ★ THE CORE ALGORITHM
│   │
│   ├── config/
│   │   ├── db.js                    ← MongoDB connection
│   │   └── jsonStorage.js           ← JSON file fallback storage
│   │
│   ├── models/
│   │   ├── Faculty.js               ← Mongoose schema
│   │   └── Subject.js               ← Mongoose schema
│   │
│   ├── controllers/
│   │   ├── facultyController.js     ← Logic for /faculty endpoints
│   │   ├── subjectController.js     ← Logic for /subjects endpoints
│   │   └── allocationController.js  ← Logic for /allocate endpoint
│   │
│   └── routes/
│       ├── facultyRoutes.js
│       ├── subjectRoutes.js
│       └── allocationRoutes.js
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx                 ← React entry point
        ├── App.jsx                  ← Layout + navigation
        ├── index.css                ← All styles
        │
        ├── services/
        │   └── api.js               ★ ALL AXIOS API CALLS HERE
        │
        └── pages/
            ├── Dashboard.jsx        ← Stats + algorithm overview
            ├── FacultyPage.jsx      ← Add/view faculty
            ├── SubjectsPage.jsx     ← Add/view subjects
            ├── AllocationPage.jsx   ← Run algorithm + view results
            └── SampleDataPage.jsx   ← Load test data with one click
```

---

## How to Run (Step-by-Step for Beginners)

### Option A: JSON Storage (Easiest — no MongoDB install needed!)

**Step 1 — Open your terminal**

**Step 2 — Start the backend**
```bash
cd smart-faculty-system/backend
npm install
```
Open `.env` and make sure this line says `true`:
```
USE_JSON_STORAGE=true
```
Then run:
```bash
npm run dev
```
You should see:
```
🚀 Server running on http://localhost:5000
📦 Storage: JSON Files
```

**Step 3 — Start the frontend** (open a NEW terminal window)
```bash
cd smart-faculty-system/frontend
npm install
npm run dev
```
You should see:
```
Local: http://localhost:5173/
```

**Step 4 — Open the app**
Go to: **http://localhost:5173**

---

### Option B: MongoDB (More realistic setup)

#### Install MongoDB locally:
- **Windows**: Download from https://www.mongodb.com/try/download/community
- **Mac**: `brew tap mongodb/brew && brew install mongodb-community`
- **Ubuntu**: `sudo apt install mongodb`
- **Start it**: `mongod` (or `brew services start mongodb-community` on Mac)

#### OR use MongoDB Atlas (Cloud — no install):
1. Go to https://cloud.mongodb.com
2. Create a free account → New Project → Build a Database → Free tier
3. Create a username + password
4. Go to "Connect" → "Connect your application"
5. Copy the connection string (looks like `mongodb+srv://user:pass@cluster...`)

#### Configure backend:
Open `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/faculty_workload
# OR for Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/faculty_workload
USE_JSON_STORAGE=false
PORT=5000
```

Then run the same commands:
```bash
cd backend && npm install && npm run dev
cd frontend && npm install && npm run dev
```

---

## API Endpoints

| Method | URL | What it does |
|--------|-----|--------------|
| POST | `/faculty` | Add a new faculty member |
| GET | `/faculty` | Get all faculty |
| DELETE | `/faculty` | Delete all faculty |
| POST | `/subjects` | Add a new subject |
| GET | `/subjects` | Get all subjects |
| DELETE | `/subjects` | Delete all subjects |
| **POST** | **`/allocate`** | **Run the greedy algorithm** |
| GET | `/allocation` | Get last allocation result |
| POST | `/reset` | Reset all loads to 0 |
| GET | `/health` | Check if server is running |

---

## How Frontend ↔ Backend Communication Works

```
React Component
     │
     │  (user clicks "Run Allocation")
     ▼
src/services/api.js
     │  allocationAPI.run()
     │  = axios.post("http://localhost:5000/allocate")
     │
     ▼
Express Backend (port 5000)
     │  POST /allocate
     │
     ▼
allocationController.js
     │  fetches faculty + subjects from DB
     │
     ▼
greedyAllocator.js ← THE ALGORITHM
     │  returns { assignments, unassigned }
     │
     ▼
Response (JSON) sent back to frontend
     │
     ▼
React state updated → UI re-renders with results
```

**CORS is enabled** in `server.js`:
```js
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:3000"],
}));
```
This allows the React app (port 5173) to call the Express server (port 5000).

---

## Greedy Algorithm — Pseudocode

```
FUNCTION greedyAllocate(subjects, faculty):

  STEP 1: Sort subjects by credits DESCENDING
          // Higher credits = higher priority = assigned first

  STEP 2: Initialize assigned_slots = {} for each faculty member

  STEP 3: FOR each subject in sorted order:

    eligible = faculty.filter(f =>
      f.expertise includes subject.required_expertise   // check 1
      AND f.availability includes subject.time_slot     // check 2
      AND f.assigned_slots does NOT include time_slot   // no conflict
      AND f.current_load + subject.credits <= f.max_load // check 3
    )

    IF eligible is empty:
      mark subject as UNASSIGNED
      CONTINUE to next subject

    // GREEDY CHOICE: pick the least-loaded eligible faculty
    selected = eligible with minimum current_load

    // ASSIGN
    selected.current_load += subject.credits
    selected.assigned_slots.push(subject.time_slot)
    record assignment

  RETURN assignments, unassigned

TIME COMPLEXITY:
  - Sort: O(n log n)
  - For each of n subjects, scan m faculty: O(n × m)
  - Total: O(n log n + n×m)  ≈ O(n log n) for small m
```

---

## Sample Test Data

### Faculty
| Name | Max Load | Expertise | Available Slots |
|------|----------|-----------|-----------------|
| Dr. Priya Sharma | 12 cr | Math, Statistics | Mon-9AM, Tue-11AM, Wed-2PM... |
| Prof. Rahul Mehta | 10 cr | CS, Data Structures | Mon-11AM, Tue-9AM... |
| Dr. Anita Desai | 14 cr | ML, Statistics, DB | Mon-2PM, Tue-2PM... |
| Prof. Vikram Nair | 8 cr | Physics, Electronics | Mon-4PM, Tue-4PM... |
| Dr. Meera Iyer | 12 cr | Database, Networks | Mon-9AM, Wed-9AM, Thu-9AM... |

### Subjects (sorted by credits)
| Subject | Credits | Requires | Time Slot |
|---------|---------|----------|-----------|
| Advanced ML | 5 | Machine Learning | Mon-2PM |
| Data Structures | 4 | Data Structures | Tue-9AM |
| Database Mgmt | 4 | Database | Wed-9AM |
| Quantum Physics | 4 | Physics | Fri-9AM |
| Probability | 3 | Statistics | Mon-9AM |
| Electronics | 3 | Electronics | Mon-4PM |
| Computer Networks | 3 | Networks | Thu-9AM |
| Calculus II | 2 | Mathematics | Tue-11AM |

### Expected Output
```
✓ Advanced ML (5cr)     → Dr. Anita Desai     [load: 5/14]
✓ Data Structures (4cr) → Prof. Rahul Mehta   [load: 4/10]
✓ Database Mgmt (4cr)   → Dr. Meera Iyer      [load: 4/12]
✗ Quantum Physics (4cr) → UNASSIGNED          [Nair has Physics but not Fri-9AM]
✓ Probability (3cr)     → Dr. Priya Sharma    [load: 3/12]
✓ Electronics (3cr)     → Prof. Vikram Nair   [load: 3/8]
✓ Computer Networks(3cr)→ Dr. Meera Iyer      [load: 7/12]
✓ Calculus II (2cr)     → Dr. Priya Sharma    [load: 5/12]
```

---

## Quick Test (no frontend needed)

Use curl or Postman:
```bash
# Add faculty
curl -X POST http://localhost:5000/faculty \
  -H "Content-Type: application/json" \
  -d '{"name":"Dr. Smith","max_load":12,"expertise":["Mathematics"],"availability":["Mon-9AM"]}'

# Add subject
curl -X POST http://localhost:5000/subjects \
  -H "Content-Type: application/json" \
  -d '{"name":"Calculus I","credits":4,"required_expertise":"Mathematics","time_slot":"Mon-9AM"}'

# Run allocation
curl -X POST http://localhost:5000/allocate

# View results
curl http://localhost:5000/allocation
```

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Cannot connect to server" | Make sure backend is running on port 5000 |
| "CORS error" in browser | Make sure CORS is enabled in server.js (it is by default) |
| MongoDB connection failed | Set USE_JSON_STORAGE=true in .env to bypass |
| "No faculty found" error | Add faculty before running allocation |
| Subjects all unassigned | Check expertise names match exactly (case-insensitive) |
| Port already in use | Change PORT in .env to 5001 and update api.js baseURL |
