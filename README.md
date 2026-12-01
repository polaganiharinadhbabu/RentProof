# RentProof

**RentProof** is an end-to-end rental management, property inspection, and home service platform. It bridges the gap between tenants, property owners, and service providers with transparent documentation, AI-assisted move-in/move-out condition inspections, maintenance dispatch, and trusted on-demand home services.

---

## 🌟 Key Features

### 🏢 Property & Tenancy Management
- **Property Listings & Showcase:** Browse detailed listings with photo galleries, amenities, furnishing status, and rental terms.
- **Rental Applications:** Seamless digital application workflow for prospective tenants with owner review and approval.
- **Tenancy Tracking:** Active lease status, rent tracking, and property assignments for owners and tenants.

### 🔍 AI-Assisted Property Inspections
- **Room-by-Room Inspections:** Comprehensive move-in, routine, and move-out inspection checklists.
- **Photo Evidence & Storage:** High-resolution photo upload linked directly to property inspection records.
- **AI Vision Analysis:** Automated defect detection (water leaks, cracks, electrical hazards, hardware defects) powered by Google Gemini Vision.

### 🛠️ Maintenance & Service Dispatch
- **Maintenance Ticketing:** Tenants can raise maintenance issues with urgency levels, category tags, descriptions, and photos.
- **Live Status Tracking:** Real-time progression tracking (`reported` → `scheduled` → `in_progress` → `resolved`).
- **Owner Resolution Oversight:** Landlords review and dispatch work directly to certified service providers.

### 🧰 On-Demand Home Services & Bookings
- **Service Catalog:** Cleaning, plumbing, electrical repairs, pest control, painting, and appliance maintenance.
- **Provider Profiles:** Verified profiles with business details, specializations, and customer ratings.
- **Service Bookings & Proof:** Scheduled booking management with before/after image proofs and customer reviews.

### 🔔 Notifications & Security
- **In-App Notifications:** Real-time alerts for booking updates, rental decisions, and maintenance status changes.
- **Role-Based Access Control (RBAC):** Dedicated views and permissions for **Tenants**, **Property Owners**, **Service Providers**, and **Admins**.
- **Secure Authentication:** JWT-based authentication with salted password hashing.

---

## 🏗️ Architecture & Tech Stack

### Frontend
- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite
- **UI Component Library:** Mantine UI v9 (`@mantine/core`, `@mantine/hooks`)
- **Icons:** Tabler Icons (`@tabler/icons-react`)
- **Routing:** React Router v7
- **HTTP Client:** Axios

### Backend
- **Framework:** FastAPI (Python 3.10+)
- **ORM & Database:** SQLAlchemy with PostgreSQL (Supabase)
- **Validation & Serialization:** Pydantic v2
- **Authentication:** JWT tokens with HS256 algorithm and Argon2 password hashing
- **Object Storage:** Supabase Storage
- **AI / Computer Vision:** Google Gemini Vision (`google-genai`)

---

## 📁 Project Structure

```text
RentProof/
├── backend/
│   ├── app/
│   │   ├── core/               # Configuration and environment settings
│   │   ├── database/           # SQLAlchemy database session and engine setup
│   │   ├── dependencies/       # FastAPI dependency injection (auth, db session)
│   │   ├── models/             # SQLAlchemy ORM database models
│   │   ├── routes/             # API route controllers (auth, properties, bookings, inspections, etc.)
│   │   ├── schemas/            # Pydantic validation schemas
│   │   ├── services/           # Business logic (AI vision, Gemini, Supabase storage, notifications)
│   │   ├── utils/              # Helper utilities (image processing)
│   │   └── main.py             # FastAPI entrypoint and middleware
│   ├── .env.example            # Backend environment variables template
│   ├── requirements.txt        # Python pip dependencies
│   ├── test_gemini.py          # Gemini AI integration test
│   └── test_workflow.py        # End-to-end platform workflow test
├── frontend/
│   ├── public/                 # Static assets and icons
│   ├── src/
│   │   ├── assets/             # Images and SVG assets
│   │   ├── components/         # Reusable UI components (Navbar, Footer, etc.)
│   │   ├── pages/              # Views (Home, Properties, Dashboards, Inspections, Bookings, etc.)
│   │   ├── App.tsx             # Root React component and route definitions
│   │   ├── main.tsx            # Application entrypoint with MantineProvider
│   │   └── index.css           # Global stylesheet
│   ├── index.html              # Vite HTML template
│   ├── package.json            # Frontend package scripts and dependencies
│   └── vite.config.ts          # Vite configuration
├── .gitignore                  # Git ignore rules (secrets, venvs, builds, node_modules)
├── package.json                # Root package configuration
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18.0.0 or later)
- **Python** (v3.10 or later)
- **PostgreSQL** or a **Supabase** project instance
- **Google Gemini API Key** (optional for AI vision features)

---

### Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate a virtual environment:**
   ```bash
   # Windows:
   python -m venv venv
   .\venv\Scripts\activate

   # macOS / Linux:
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables:**
   Copy the example environment file and fill in your database and API credentials:
   ```bash
   cp .env.example .env
   ```

   Variables in `.env`:
   ```dotenv
   DATABASE_URL=postgresql://user:password@localhost:5432/rentproof
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_KEY=your-supabase-key
   JWT_SECRET_KEY=your-secure-jwt-secret
   GEMINI_API_KEY=your-gemini-api-key
   ```

5. **Run the backend server:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The interactive Swagger documentation will be available at [http://localhost:8000/docs](http://localhost:8000/docs).

---

### Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The application will be running at [http://localhost:5173](http://localhost:5173).

---

### Running Tests

To verify end-to-end functionality across backend routes (users, properties, bookings, inspections, maintenance, reviews):
```bash
cd backend
python test_workflow.py
```

---

## 🔒 Security & Privacy

- **Environment Isolation:** All API secrets, database connection strings, and JWT keys must reside solely in `.env` files and are strictly excluded from version control.
- **Password Security:** Credentials are salted and hashed using Argon2/bcrypt prior to database storage.
- **Authorization:** Protected API endpoints validate Bearer tokens using JWT verification.

---

## 📄 License

This project is licensed under the MIT License.
