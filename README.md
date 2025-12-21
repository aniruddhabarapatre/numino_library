# 📚 Library Management System

A simple library management system built using **PostgreSQL**, **Python gRPC**, **Node.js API Gateway**, and **React (Vite)**.

This project demonstrates:
- Backend service design using **gRPC**
- Relational database schema design with constraints
- **API Gateway pattern** for frontend integration
- Clean, reproducible local setup using **Docker Compose**
- Practical frontend UX decisions with real-world considerations

---

## 🏗 Architecture Overview

```
React (Vite)
   |
   | HTTP / JSON
   v
Node.js API Gateway
   |
   | gRPC
   v
Python gRPC Server
   |
   v
PostgreSQL
```

---

## 🧱 Tech Stack

- **Frontend**: React + TypeScript (Vite, Material UI)
- **API Gateway**: Node.js (Express)
- **Backend**: Python gRPC (`grpc.aio`)
- **Database**: PostgreSQL
- **Infrastructure**: Docker & Docker Compose
- **Python tooling**: `uv`

---

## 🗄 Database Schema

The system uses three core tables:

- **members**
- **books**
- **borrowing_records**

#### Key constraints:

- available_copies can never exceed total_copies
- Borrowing records reference valid members and books
- Cascading deletes preserve referential integrity

#### Seed data includes:

- 5 members
- 10 books across multiple genres

---

## 🚀 Running the Project

### Reset database (fresh schema + seed)

```bash
docker compose down -v
docker compose up -d
```

### Start backend services

```bash
docker compose up --build
```

- PostgreSQL → `localhost:5433`
- gRPC server → `localhost:50051`

### Run gRPC test client (optional)

```bash
cd grpc_server
uv sync
uv run python test_client.py
```

### Start Node gateway

```bash
cd node_gateway
npm install
npm run dev
```

### Start React frontend

```bash
cd react-app
npm install
npm run dev
```

Frontend → http://localhost:5173  
Gateway → http://localhost:3000

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|------|---------|-------------|
| GET | /books | List books |
| GET | /members | List members |
| POST | /borrow | Borrow a book |
| POST | /return | Return a book |
| GET | /loans/:memberId | Active loans |

---

## 🎨 UX Notes

Dropdowns are used for member/book selection for clarity.

In a real-world system, these would be replaced with searchable,
type-ahead inputs or server-side filtering for scalability.

🎨 Frontend UX Notes

- Member and book selection uses dropdowns populated from backend data
- Books with zero availability are disabled in the UI
- Borrow action is disabled unless valid selections are made

### UX Note (Real-World Consideration)

For simplicity, the UI uses dropdowns to select members and books.

In a real production system with large datasets, these dropdowns would be
replaced with searchable type-ahead inputs or server-side filtered search
(e.g. autocomplete with pagination).

This approach was intentionally kept simple for clarity and assignment
scope, while acknowledging real-world scalability requirements.

## 📌 Notes & Assumptions

- gRPC is the primary backend interface
- The Node.js gateway exists solely to bridge browser limitations
- No authentication is implemented (out of scope for this assignment)
- Focus is on correctness, clarity, and architecture

## 🔮 Possible Future Improvements

- Authentication & authorization
- Pagination and filtering
- gRPC streaming
- Search-based UI inputs
- Cloud deployment (AWS / Azure)
- Observability (metrics, tracing)

## Scope Note

Book and member creation/editing workflows are intentionally not implemented. 
The focus is on borrowing and returning flows, API integration, and correctness of state transitions.

In a production system, these would be exposed via separate administrative
interfaces.

### UX Note: Loan Display

The return-book dropdown currently displays a short loan identifier and due date.
In a production system, this endpoint would typically join against the books
table (or return denormalized data) to include the book title.

This was intentionally omitted here to keep the API minimal and focused on
transaction correctness.

---

## 👤 Author

Aniruddha Barapatre

## License

This project is provided for evaluation purposes only.
All rights are reserved by the author.
