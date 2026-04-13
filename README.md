# FileSure Intern Assignment — Company Records Platform

A full-stack project that ingests a messy CSV of company records into MongoDB, exposes it via a Node.js REST API, and displays it in a clean frontend.

---

## 📁 Project Structure

```
filesure-intern/
├── data/
│   └── company_records.csv       ← The CSV data (80 records)
│
├── backend/
│   ├── ingest.py                 ← Part 1: Python data ingestion script
│   ├── server.js                 ← Part 2: Express API entry point
│   ├── package.json              ← Node.js dependencies
│   ├── .env                      ← Environment variables (MongoDB URI, port)
│   ├── models/
│   │   └── Company.js            ← Mongoose schema
│   └── routes/
│       └── companies.js          ← All API route handlers
│
└── frontend/
    └── index.html                ← Part 3: Plain HTML/JS frontend
```

---

## ⚙️ Prerequisites

| Tool    | Version | Download                  |
| ------- | ------- | ------------------------- |
| Python  | 3.8+    | https://python.org        |
| Node.js | 18+     | https://nodejs.org        |
| MongoDB | Atlas   | https://cloud.mongodb.com |

---

## 🚀 Setup Instructions

### Step 1 — Configure MongoDB Atlas

This project uses MongoDB Atlas (cloud). No local MongoDB installation needed.

1. Go to https://cloud.mongodb.com
2. Click your cluster → **Connect** → **Drivers**
3. Copy your connection string
4. Open `backend/.env` and update:

```
MONGO_URI=mongodb+srv://yourname:yourpassword@cluster.mongodb.net/filesure
PORT=3000
```

Also update the same connection string in `backend/ingest.py` line 30.

---

### Step 2 — Run the Python Ingestion Script

```bash
cd backend

pip install pymongo

python ingest.py
```

Expected output:

```
✅ Connected to MongoDB. Starting data ingestion...
  ℹ️  Row 5: No CIN for 'Vertex Enterprises Pvt Ltd'
  ⚠️  Row 7: Invalid email '@@gmail.com' for 'Nexus Solutions Pvt Ltd' — flagged
  ...
✅ Inserted 80 records into MongoDB.
✅ Indexes created: status, state, status+state (compound), cin (unique sparse)

📊 INGESTION SUMMARY
─────────────────────────────────
  Total records processed : 80
  Records with blank CIN  : 5
  Records with bad email  : 4
  Records in MongoDB      : 80
─────────────────────────────────
🎉 Done! Start the Node.js API next.
```

---

### Step 3 — Start the Node.js API

```bash
cd backend

npm install

node server.js
```

API runs at: **http://localhost:3000**

Test in browser:

- http://localhost:3000/
- http://localhost:3000/companies
- http://localhost:3000/companies?status=Active&state=Maharashtra
- http://localhost:3000/companies/summary

---

### Step 4 — Open the Frontend

Keep the `node server.js` terminal running. Then just open the HTML file:

```bash

start frontend\index.html

```

Or double-click `frontend/index.html` in your file explorer.

---

## 📡 API Reference

### `GET /companies`

Returns all companies with optional filters and pagination.

| Query param | Type   | Example     | Description                 |
| ----------- | ------ | ----------- | --------------------------- |
| status      | string | `Active`    | Filter by status            |
| state       | string | `Telangana` | Filter by state             |
| page        | number | `2`         | Page number (default: 1)    |
| limit       | number | `20`        | Records per page (max: 100) |

**Example:** `GET /companies?status=Active&state=Telangana&page=1&limit=10`

**Response:**

```json
{
  "success": true,
  "pagination": { "total": 12, "page": 1, "limit": 10, "totalPages": 2 },
  "data": [ { "cin": "U74999TS2016PTC539486", "company_name": "Allied Finance Pvt Ltd", ... } ]
}
```

---

### `GET /companies/summary`

Returns company counts grouped by status.

**Response:**

```json
{
  "success": true,
  "total": 80,
  "data": [
    { "status": "Active", "count": 40 },
    { "status": "Strike Off", "count": 19 },
    { "status": "Under Liquidation", "count": 15 },
    { "status": "Dormant", "count": 6 }
  ]
}
```

---

### `GET /companies/:id`

Returns a single company by its MongoDB `_id`.

---

## 🧹 Data Cleaning Decisions (based on actual CSV)

| Issue                  | What was found                                                                        | What we did                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Status casing          | `active`, `Active`, `ACTIVE`, `Struck Off`, `STRIKE OFF`, `DORMANT`                   | Normalized to 4 values: Active / Strike Off / Under Liquidation / Dormant           |
| Date formats           | `DD-MM-YYYY`, `MM/DD/YYYY`, `YYYY/MM/DD` (3 formats)                                  | Try each format in order; `11/16/2011` proves slash = MM/DD                         |
| Capital field          | `₹50,000,000`, `Rs. 100000`, `1,000,000`, `50000000`                                  | Strip all non-digits with regex → store as integer                                  |
| Bad emails             | `@@gmail.com`, `contact @ company.co.in`, `hello@company.co.in..`, `contact@catalyst` | Remove spaces, strip trailing dots, validate with regex — flag bad ones, never drop |
| Blank CIN              | 5 rows missing                                                                        | Store as `null`; partial index prevents duplicate-key error                         |
| Blank director_2       | 14 rows                                                                               | Store as `null` — valid for single-director companies                               |
| Blank last_filing_date | 11 rows                                                                               | Store as `null` — not required                                                      |

---

## 🛠️ Tech Stack

- **Python 3** + **pymongo** — data ingestion and cleaning
- **Node.js** + **Express** + **Mongoose** — REST API
- **MongoDB Atlas** — cloud database
- **Plain HTML/CSS/JS** — frontend (no build tools needed)
