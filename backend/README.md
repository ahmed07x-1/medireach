# MediReach – Backend

\<p align="center">   \<strong>Java Spring Boot Backend & REST API Services\</strong> \</p>

\<p align="center">   \<a href="[https://github.com/ahmed07x-1/medireach](https://github.com/ahmed07x-1/medireach)">Main Repository\</a> •   \<a href="[https://medireach-frontend.vercel.app/](https://medireach-frontend.vercel.app/)">Live Application\</a> \</p>

## 📌 Overview

The MediReach backend is developed using Java and Spring Boot. It provides RESTful APIs and business logic to support the MediReach medicine donation platform.

The backend handles user authentication, medicine donation management, NGO/clinic operations, donation verification, notifications, administration, and medicine scanning.

The application uses MySQL for data persistence, Spring Data JPA for database operations, JWT for authentication, and Spring Cloud API Gateway for API routing.

## 🛠️ Technology Stack

| Technology           | Purpose                   |
| -------------------- | ------------------------- |
| Java 21              | Backend programming       |
| Spring Boot 4.1.1    | Backend framework         |
| Spring Security      | Application security      |
| Spring Data JPA      | Database operations       |
| Hibernate            | ORM                       |
| MySQL                | Relational database       |
| Spring Cloud Gateway | API routing               |
| JWT                  | Authentication            |
| Maven                | Dependency management     |
| Java Mail            | Email services            |
| OCR.space API        | Medicine text recognition |
| Docker               | Containerization support  |
| REST APIs            | Frontend communication    |

## ✨ Key Features

### 🔐 Authentication & Security

- User registration and login.
- JWT-based authentication.
- Role-based access control.
- Forgot password and password reset functionality.
- OTP verification functionality.

### 💊 Medicine Donation Management

- Create and manage medicine donations.
- Store medicine details and donation information.
- Track donation status and verification.
- Manage donation acceptance and collection workflows.

### 🏥 NGO & Clinic Management

- NGO/clinic registration and profile management.
- Organization verification.
- Medicine requirement management.
- Search and access available donations.
- Accept or decline donations.

### ✅ Donation Verification

- Review submitted medicine donations.
- Approve or reject donation requests.
- Maintain verification records.
- Track reviewed donations.

### 📊 Admin Management

- User management.
- NGO approval management.
- Dashboard statistics.
- Donation reports.
- Administrative operations.

### 🔔 Notification Management

- Store and retrieve notifications.
- Support donation-related updates.

### 📷 Medicine OCR Integration

- Extract medicine information from uploaded images.
- Parse medicine names and expiry information.
- Categorize extracted medicine details.
- Integrate with OCR.space for text recognition.
- Store uploaded medicine photographs.

## 🏗️ Backend Architecture

```text
              React Frontend
                    |
                    v
          Spring Cloud API Gateway
                 Port 8081
                    |
                    v
           MediReach Backend
                 Port 8080
                    |
       +------------+------------+
       |            |            |
       v            v            v
 Authentication  Donation     Admin / NGO
    Service      Management    Management
       |            |            |
       +------------+------------+
                    |
                    v
               MySQL DB
```

## 📂 Project Structure

```text
backend/
│
├── medireach-backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── medireach_backend/
│   │   │   │       ├── controller/
│   │   │   │       ├── service/
│   │   │   │       ├── repository/
│   │   │   │       ├── entity/
│   │   │   │       ├── dto/
│   │   │   │       ├── security/
│   │   │   │       ├── notification/
│   │   │   │       ├── ocr/
│   │   │   │       └── Verifier/
│   │   │   │
│   │   │   └── resources/
│   │   │       └── application.properties.example
│   │   │
│   │   └── test/
│   │
│   ├── Dockerfile
│   └── pom.xml
│
└── api-gateway/
    ├── src/
    │   ├── main/
    │   │   ├── java/
    │   │   └── resources/
    │   │       └── application.yml
    │   └── test/
    │
    ├── Dockerfile
    └── pom.xml
```

## ⚙️ Prerequisites

Make sure the following are installed:

- Java JDK 21
- Apache Maven
- MySQL Server
- Git
- IDE such as IntelliJ IDEA or Eclipse

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/ahmed07x-1/medireach.git
```

### 2. Navigate to the backend directory

```bash
cd medireach/backend
```

### 3. Configure MySQL Database

Start your MySQL server and create the database:

```sql
CREATE DATABASE medireach_db;
```

### 4. Configure application properties

Navigate to:

```text
medireach-backend/src/main/resources/
```

Copy the example configuration file and create `application.properties`.

Configure the following properties with your local credentials:

```properties
spring.application.name=medireach-backend

spring.datasource.url=jdbc:mysql://localhost:3306/medireach_db?createDatabaseIfNotExist=true
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD

spring.jpa.hibernate.ddl-auto=update

spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=YOUR_EMAIL_ADDRESS
spring.mail.password=YOUR_EMAIL_APP_PASSWORD

ocr.space.api-key=YOUR_OCR_SPACE_API_KEY

app.jwt.secret=YOUR_SECURE_JWT_SECRET
app.admin.password=YOUR_ADMIN_PASSWORD
```

**Important:** Never commit real passwords, API keys, email credentials, or JWT secrets to GitHub.

### 5. Run the Spring Boot Backend

Open a terminal inside:

```text
backend/medireach-backend
```

Run:

```bash
mvn spring-boot:run
```

The backend will start on:

```text
http://localhost:8080
```

### 6. Run the API Gateway

Open another terminal inside:

```text
backend/api-gateway
```

Run:

```bash
mvn spring-boot:run
```

The API Gateway will start on:

```text
http://localhost:8081
```

The gateway forwards frontend API requests to the Spring Boot backend.

## 🔗 API Gateway Configuration

The API Gateway routes requests to the backend using configured paths, including:

| API Route               | Purpose               |
| ----------------------- | --------------------- |
| `/auth/**`              | Authentication        |
| `/api/donations/**`     | Donation management   |
| `/api/donor/**`         | Donor operations      |
| `/api/ngo/**`           | NGO/clinic operations |
| `/api/verifier/**`      | Donation verification |
| `/api/admin/**`         | Admin operations      |
| `/api/notifications/**` | Notifications         |
| `/uploads/**`           | Uploaded photos       |

The backend URL can be configured using the `BACKEND_URL` environment variable.

## 🔒 Security

MediReach implements:

- Spring Security.
- JWT authentication.
- Role-based authorization.
- Password reset workflows.
- Protected REST API endpoints.
- Environment-based sensitive configuration.

## 🐳 Docker Support

Dockerfiles are included for the backend application and API Gateway to support containerized deployment.

Refer to each service's Dockerfile when building the respective container images.

## 🔗 Project Links

**Live Application:**
[https://medireach-frontend.vercel.app/](https://medireach-frontend.vercel.app/)

**GitHub Repository:**
[https://github.com/ahmed07x-1/medireach](https://github.com/ahmed07x-1/medireach)

## 👨‍💻 Developer

**Mohd Younus Ahmed**

Java Full Stack Developer | Java | Spring Boot | React.js | MySQL

GitHub: [https://github.com/ahmed07x-1](https://github.com/ahmed07x-1)

## 🙏 Acknowledgement

Developed as the final major project of the Full Stack Java Development course at **NIIT**, under the mentorship and guidance of **Shahid Killedar Sir**.

---

\<p align="center">
&#x20; \<strong>MediReach – Technology for a Better Healthcare Community.\</strong>
\</p>
