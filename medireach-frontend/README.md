# MediReach – Frontend

<p align="center">
  <strong>A Digital Platform for Medicine Donations</strong>
</p>

<p align="center">
  <a href="https://medireach-frontend.vercel.app/">Live Demo</a> •
  <a href="https://github.com/ahmed07x-1/medireach">GitHub Repository</a>
</p>

## 📌 Overview

MediReach is a healthcare-focused medicine donation platform developed to connect medicine donors with NGOs and clinics that need essential medicines.

The frontend is built using React.js and TypeScript, providing a responsive and user-friendly interface for donors, NGOs/clinics, verifiers, and administrators.

It communicates with the Spring Boot backend through REST APIs routed via Spring Cloud API Gateway.

## ✨ Key Features

- **User Authentication:** Login, registration, forgot password, and password reset.
- **Donor Dashboard:** Manage medicine donations and track donation status.
- **Medicine Donations:** Submit medicine details and manage donated medicines.
- **NGO/Clinic Dashboard:** Search available donations and manage medicine requirements.
- **Donation Management:** View matched donations and manage acceptance workflows.
- **Verifier Dashboard:** Review pending donations and manage verification decisions.
- **Admin Dashboard:** Manage users, NGO approvals, and reports.
- **Notifications:** View updates and donation-related notifications.
- **Responsive UI:** User-friendly interface across different screen sizes.
- **Medicine OCR:** Frontend integration with medicine scanning functionality.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend library |
| TypeScript | Type safety |
| Vite | Development and build tool |
| React Router | Client-side routing |
| React Hook Form | Form management |
| Lucide React | Icons |
| React Icons | Icon library |
| Tesseract.js | OCR functionality |
| CSS | Styling |
| REST APIs | Backend communication |

## 📂 Project Structure

```text
medireach-frontend/
│
├── public/
│
├── src/
│   ├── api/
│   │   ├── adminApi.ts
│   │   └── ngoApi.ts
│   │
│   ├── assets/
│   ├── components/
│   │   ├── auth/
│   │   └── public_dashboard/
│   │
│   ├── config/
│   │   └── api.ts
│   │
│   ├── pages/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── donor/
│   │   ├── ngo/
│   │   └── verifier/
│   │
│   ├── utils/
│   ├── App.tsx
│   ├── main.tsx
│   ├── App.css
│   └── index.css
│
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/ahmed07x-1/medireach.git
```

### 2. Navigate to the frontend directory

```bash
cd medireach/medireach-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure the API URL

Create a `.env` file in the frontend root directory:

```env
VITE_API_BASE_URL=http://localhost:8081
```

The frontend uses the API Gateway on port `8081` by default.

For production deployment, configure `VITE_API_BASE_URL` with your deployed API Gateway URL.

### 5. Start the development server

```bash
npm run dev
```

The application will be available at:

```text
http://localhost:5173
```

## 🏗️ Build for Production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

## 🔗 Backend Integration

The frontend communicates with the MediReach backend through REST APIs.

**Request Flow:**

```text
React Frontend
      |
      v
Spring Cloud API Gateway
      |
      v
Spring Boot Backend
      |
      v
MySQL Database
```

Authentication uses JWT tokens, which are attached to authorized API requests.

## 🚀 Live Deployment

**Live Application:**  
https://medireach-frontend.vercel.app/

**Source Code:**  
https://github.com/ahmed07x-1/medireach

## 👨‍💻 Developer

**Mohd Younus Ahmed**

Java Full Stack Developer | React.js | Spring Boot | TypeScript

GitHub: https://github.com/ahmed07x-1

## 🙏 Acknowledgement

Developed as the final major project of the Full Stack Java Development course at **NIIT**, with valuable mentorship and guidance from **Shahid Killedar Sir**.

---

<p align="center">
  <strong>MediReach – Connecting Donations with Those in Need.</strong>
</p>
