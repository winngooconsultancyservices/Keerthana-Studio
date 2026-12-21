# Keerthana Photography — Full-Stack Single-Page Portfolio

An editorial, single-page photography portfolio website featuring a **React.js (Node.js + Vite)** frontend and a **Java Spring Boot** REST API backend for handling contact and booking enquiries.

---

## Color Palette & Design System

Styled with the **Drift** zero-G cosmic editorial theme (`3D Tether • Grab+Throw • Tumbling Letters`):
- **Deep Cosmic Void:** `#05070B` (primary dark canvas)
- **Orbital Surface:** `#0C111B` & `#121A2A` (elevated cards & glass panels)
- **Lunar Silver-White:** `#F3F6FB` & `#94A3B8` (crisp typography & telemetry copy)
- **Visor Solar Gold:** `#FF9F43` (primary CTAs, visor glint, active pills & highlights)
- **Tether Telemetry Cyan:** `#38BDF8` (3D tether highlights, HUD readouts & focus accents)

---

## Project Structure

```text
keerthana photography/
├── README.md
├── frontend/                              # Node.js + React.js (Vite)
│   ├── index.html                         # SEO metadata & Google Fonts
│   ├── package.json
│   ├── vite.config.js                     # Dev proxy: /api -> http://localhost:8080
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/                        # Local high-resolution portfolio photographs
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── styles/global.css              # Editorial theme tokens & responsive styles
│       ├── data/
│       │   ├── studioConfig.js            # Editable contact placeholders & social links
│       │   ├── galleryData.js             # Masonry gallery & all 8 photography categories
│       │   └── servicesData.js            # All 8 photography service cards
│       ├── services/enquiryApi.js         # Spring Boot REST API client
│       ├── hooks/useReveal.js             # Subtle scroll-reveal animations
│       └── components/
│           ├── Navbar.jsx                 # Sticky nav, smooth scroll, mobile drawer
│           ├── Hero.jsx                   # Full-viewport hero & dual CTAs
│           ├── About.jsx                  # "Behind the Lens" section
│           ├── Gallery.jsx                # Category filter + masonry photo grid
│           ├── Lightbox.jsx               # Modal image viewer (prev/next + keyboard nav)
│           ├── Services.jsx               # 8 service cards with Enquire Now pre-fill
│           ├── Contact.jsx                # Contact details + validated enquiry form
│           ├── Footer.jsx                 # Navy Blue footer & quick links
│           └── Icons.jsx                  # Lightweight custom SVG icons
└── backend/                               # Java 17 + Spring Boot 3.4 (Maven)
    ├── pom.xml
    └── src/
        ├── main/
        │   ├── java/com/keerthana/photography/
        │   │   ├── PhotographyBackendApplication.java
        │   │   ├── config/CorsConfig.java
        │   │   ├── controller/EnquiryController.java
        │   │   ├── dto/EnquiryRequest.java
        │   │   ├── dto/EnquiryResponse.java
        │   │   ├── dto/ApiErrorResponse.java
        │   │   ├── exception/GlobalExceptionHandler.java
        │   │   ├── model/Enquiry.java
        │   │   └── service/EnquiryService.java
        │   └── resources/application.properties
        └── test/
            └── java/com/keerthana/photography/controller/EnquiryControllerTest.java
```

---

## Prerequisites

- **Node.js** `v18+` and **npm** `v9+` (for the React frontend)
- **Java JDK** `17+` and **Apache Maven** `3.9+` (for the Spring Boot backend)

---

## Running Locally

### 1. Start the Java Spring Boot Backend (`http://localhost:8080`)

Open a terminal in the `backend` folder:

```bash
cd backend
mvn spring-boot:run
```

Verify the API is running:

```bash
curl http://localhost:8080/api/health
```

Run backend unit & controller tests:

```bash
cd backend
mvn test
```

#### Available REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check (`{"status": "UP", ...}`) |
| `GET` | `/api/services` | Returns the 8 supported photography service categories |
| `POST` | `/api/enquiries` | Validates and records a new photography booking enquiry (`201 Created`) |
| `GET` | `/api/enquiries` | Lists submitted enquiries stored in memory during the server session |

---

### 2. Start the Node.js React Frontend (`http://localhost:5173`)

Open a second terminal in the `frontend` folder:

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

Vite automatically proxies requests from `/api/*` to `http://localhost:8080`. If you deploy the backend to a different host, set `VITE_API_BASE_URL` in `frontend/.env` (for example `VITE_API_BASE_URL=https://api.yourdomain.com`).

#### Production Build

```bash
cd frontend
npm run build
npm run preview
```

---

## Customizing Studio Contact Details

All business contact details are kept as editable placeholders in a single file:

- `frontend/src/data/studioConfig.js`

Update `phoneDisplay`, `emailDisplay`, `addressDisplay`, `instagramUrl`, and `whatsappNumber` with your real studio details before going live.
