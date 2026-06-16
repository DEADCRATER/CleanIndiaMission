# 🇮🇳 Clean India Mission (Swachh Bharat) Dashboard

![Clean India Mission Banner](clean_india_banner.png)

An intelligent, multi-platform ecosystem designed to report, verify, assign, and track waste management across cities in India. The platform consists of a **Node.js/Express Backend** with automated proximity-based worker routing, a **FastAPI AI Module** using TensorFlow for automatic waste classification, a **React/Vite Frontend** with Leaflet heatmaps, and a **Jetpack Compose Android Mobile App**.

---

## 📸 Product Showcase

### 🏠 Web Landing Page
A polished, modern landing page detailing EcoClean's statistics, mission, and features.
![EcoClean Web Landing Page](screenshots/landing_page.png)

### 🔐 Multi-Role Secure Login
A unified dark-mode authentication panel serving Citizens, Workers, and Admins.
![Multi-Role Login Portal](screenshots/login_portal.png)

### 🗑️ AI-Powered Waste Reporting
Citizens can report waste using a 2-step wizard, specifying location, description, and severity. The integrated FastAPI TensorFlow service verifies that the image contains waste before submission.
![AI-Powered Waste Reporting Screen](screenshots/report_waste.png)

### 📊 Admin Command Center Dashboard
An advanced management panel displaying live incident maps, key system statistics (total reports, pending actions, active force, success rate), and a system-wide incident log for tracking and assigning workers.
![Admin Command Center Dashboard](screenshots/admin_dashboard.png)

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Clients
        MA["Android Mobile App (Jetpack Compose)"]
        FE["React Web App (Vite + TailwindCSS)"]
    end

    subgraph Backend Services
        BE["Express API Server (Port 8000)"]
        DB[("MongoDB Database")]
    end

    subgraph Intelligent Processing
        AI["FastAPI AI Server (Port 8001)"]
        TF["TensorFlow Garbage Classifier (final_trash_classifier_model.h5)"]
    end

    MA -->|Submit Reports / View Dashboard| BE
    FE -->|Submit Reports / Heatmap Insights| BE
    BE -->|Read/Write Data| DB
    BE -->|Verify Image| AI
    AI -->|Classify Waste| TF
```

---

## 📁 Repository Structure

*   [Backend/](file:///Users/bhavesh/Work/CleanIndiaMission/Backend) - Node.js Express API.
    *   [Backend/AI/](file:///Users/bhavesh/Work/CleanIndiaMission/Backend/AI) - FastAPI Python server running TensorFlow trash classification.
    *   [Backend/scripts/](file:///Users/bhavesh/Work/CleanIndiaMission/Backend/scripts) - Database seeding scripts.
*   [Frontend/](file:///Users/bhavesh/Work/CleanIndiaMission/Frontend) - React 19 web app with TailwindCSS & Leaflet Maps.
*   [MobileApp/](file:///Users/bhavesh/Work/CleanIndiaMission/MobileApp) - Kotlin Android app using Jetpack Compose and Retrofit.

---

## 🛠️ System Requirements & Setup

### Prerequisites
Before setting up the components, ensure you have the following installed on your system:
*   **Node.js**: v18.0.0 or higher (Native fetch support is required)
*   **MongoDB**: v4.4 or higher (Running locally or a MongoDB Atlas URI)
*   **Python**: v3.9 or higher (For TensorFlow & FastAPI AI Server)
*   **Android Studio**: Hedgehog or newer (For Mobile App)
*   **Java Development Kit (JDK)**: JDK 17 (Recommended for Kotlin compile target compatibility)

---

### 🟢 1. Backend Service Setup

The Express backend coordinates user authorization, reporting, file uploads, automated worker routing (proximity-based round-robin), and seeding.

#### Setup Steps:
1. Navigate to the backend directory:
   ```bash
   cd Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `Backend` root using the `.env.example` template:
   ```ini
   PORT=8000
   MONGO_URI=mongodb://127.0.0.1:27017/clean_city
   JWT_SECRET=your_jwt_secret_key
   EMAIL_USER=your_email@gmail.com
   EMAIL_APP_PASS=your_app_password
   VITE_API_URL=http://localhost:8000/api
   ```
4. Run in Developer Mode (Auto-reloading via `nodemon`):
   ```bash
   npm run dev
   ```
   *The server runs by default on `http://localhost:8000`.*

> [!IMPORTANT]
> A static file route is exposed at `/uploads` to serve waste report images. Make sure the directory `Backend/uploads` exists or will be auto-created during form uploads.

#### Database Seeding
To populate sample reporting data across Chandigarh and other major Indian cities:
1. Seed the test users (Admin, Worker, Citizen):
   *Note: Send a POST request to `/api/auth/register` to register your admin account or trigger the controller method `seedTestUsers` in* [Backend/controllers/seedController.js](file:///Users/bhavesh/Work/CleanIndiaMission/Backend/controllers/seedController.js) *if mapped.*
2. Seed the Chandigarh region:
   ```bash
   node scripts/seedChandigarh.js
   ```
3. Seed nationwide heatmap data:
   ```bash
   node scripts/seedIndiaHeatmap.js
   ```

---

### 🤖 2. FastAPI AI Service Setup

The AI service verifies whether an uploaded image contains waste using a pre-trained Keras Model (`final_trash_classifier_model.h5`) prior to report generation.

#### Setup Steps:
1. Navigate to the AI directory:
   ```bash
   cd Backend/AI
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Install the required Python packages:
   ```bash
   pip install fastapi uvicorn tensorflow numpy Pillow python-multipart
   ```
4. Place the target model `final_trash_classifier_model.h5` inside `/Users/bhavesh/Sem6/` or update the `MODEL_PATH` variable in [model.py](file:///Users/bhavesh/Work/CleanIndiaMission/Backend/AI/model.py).
5. Start the FastAPI server:
   ```bash
   python model.py
   ```
   *The AI API will run on `http://localhost:8001`.*

> [!NOTE]
> When a report is submitted via the Backend Express server, the server forwards the binary image to the FastAPI server at `http://localhost:8001/predict` for automated verification.

---

### 💻 3. React Web Frontend Setup

A responsive analytics and reporting dashboard built with React 19, TailwindCSS, and Leaflet Maps for visualizing waste density hot spots.

#### Setup Steps:
1. Navigate to the frontend directory:
   ```bash
   cd Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `Frontend` root using the `.env.example` template:
   ```ini
   VITE_API_URL=http://localhost:8000/api
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```
   *The client app runs on `http://localhost:5173`.*
5. To build for production:
   ```bash
   npm run build
   ```

---

### 📱 4. Android Mobile Application Setup

A Native Android App written in Kotlin using Jetpack Compose, targeting API Level 34. Handles user reporting (camera capture + upload), user dashboard statistics, and worker task lists.

#### Setup Steps:
1. Launch **Android Studio**.
2. Select **Open** and choose the [MobileApp/](file:///Users/bhavesh/Work/CleanIndiaMission/MobileApp) directory.
3. Configure the JDK location to use **JDK 17** in Settings (Build, Execution, Deployment -> Build Tools -> Gradle -> Gradle JDK).
4. Sync the Gradle files (`build.gradle.kts` configuration).
5. Build the application and run on an Android Emulator running API level 24 or above.

> [!TIP]
> The Retrofit networking client [RetrofitClient.kt](file:///Users/bhavesh/Work/CleanIndiaMission/MobileApp/app/src/main/java/com/cleanindiamission/app/api/RetrofitClient.kt) uses the emulator loopback address `http://10.0.2.2:8000/api/` to reach the local backend Express server. If deploying to a physical device, update this to your local system's IP address.

---

## 📡 Core API Routes

### Authentication
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new citizens / upload profile photo | Public |
| `POST` | `/api/auth/login` | Login for all roles (Citizen, Worker, Admin) | Public |
| `POST` | `/api/auth/onboard-worker` | Onboard new waste workers | Admin Only |
| `GET` | `/api/auth/workers` | Get list of all registered workers | Admin Only |

### Waste Reports & Management
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/waste/report` | Submit a report (includes AI photo verification) | Authorized |
| `GET` | `/api/waste/reports` | Retrieve all submitted reports | Admin Only |
| `GET` | `/api/waste/jobs` | Retrieve reports assigned to current worker | Worker Only |
| `GET` | `/api/waste/my-reports` | Retrieve reports submitted by current citizen | Citizen Only |
| `PUT` | `/api/waste/report/:id` | Update report state (`assigned`, `in-progress`, `resolved`) | Admin/Worker |
| `GET` | `/api/waste/stats` | Retrieve dashboard stats | Admin Only |
| `GET` | `/api/waste/csv` | Download all reporting data in CSV format | Admin Only |

---

## 🤝 Key Technologies & Libraries Used

### Backend & AI
*   **Express.js (v5)** - REST API routing.
*   **Mongoose (v9)** - MongoDB Object Modeling.
*   **FastAPI & Uvicorn** - High performance Python APIs.
*   **TensorFlow & Keras** - Image validation and machine learning.
*   **Multer** - Handle multipart form-data file uploads.

### Web Frontend
*   **React 19 & React Router DOM v7** - UI rendering and client-side routing.
*   **Vite** - High-speed bundling.
*   **Leaflet & React-Leaflet** - Mapping and interactive heatmaps.
*   **TailwindCSS v3** - Styling utility library.

### Mobile App
*   **Jetpack Compose & Material 3** - Modern declarative UI styling.
*   **Retrofit & OkHttp** - REST client and request interception.
*   **WorkManager** - Reliable background notifications.
