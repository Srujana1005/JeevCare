# JeevCare – Patient Management System

**A Full-Stack Application for Managing the Complete Patient Journey**

JeevCare is a full-stack Patient Management System designed to organize and manage patient information throughout their healthcare journey.

The application focuses on maintaining patient records, managing outpatient and inpatient workflows, handling admissions and discharges, preserving patient history, and supporting readmission without creating duplicate patient records.

**Core concept:** Every patient has a permanent identity, while each hospital admission is maintained as a separate record.

---

## Live Application

- **Frontend:** https://jeev-care.vercel.app/
- **Backend:** https://jeevcare-backend.onrender.com
- **GitHub:** https://github.com/Srujana1005/JeevCare
- 
## 🛠️ Tech Stack

- **Frontend:** React.js, Vite, JavaScript
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **API Integration:** Axios, REST APIs
- **Backend:** Java, Spring Boot
- **ORM:** Spring Data JPA, Hibernate
- **Database:** TiDB Cloud (MySQL Compatible)
- **Build Tool:** Maven
- **Frontend Deployment:** Vercel
- **Backend Deployment:** Render

# Key Features

## 1. Patient Registration and Management

- Register new patients.
- Generate a unique patient ID.
- Maintain patient personal and contact information.
- View complete patient records.
- Edit patient details.
- Search patients using available patient identifiers and details.
- Filter patient records by relevant attributes such as ward, department and doctor.
- Track patient status throughout the care journey.

## 2. Complete Patient Journey

JeevCare maintains a patient's journey from initial registration to subsequent admissions.

### New Patient Registration

1. Search for an existing patient.
2. If the patient does not exist, register them.
3. Generate a permanent patient ID.
4. Continue with outpatient care or inpatient admission.

### Existing Patient and Readmission

1. Search for the returning patient.
2. Retrieve their existing patient record.
3. Review their previous patient and admission history.
4. Reuse their existing patient ID.
5. Create a separate admission record.
6. Preserve previous admission and discharge information.

A patient is not registered again simply because they return to the hospital.

## 3. Outpatient Management

- Manage outpatient patient records.
- Associate patients with the relevant doctor and department.
- Maintain patient information and status.
- Support the transition from registration to further care when required.

## 4. Admission Management

- Create patient admission records.
- Associate admissions with existing patients.
- Assign the relevant doctor and department.
- Select ward, room and bed during admission.
- Track admission status.
- Maintain individual admission records for each patient visit.

### Bed Selection Workflow

**Ward → Room → Bed**

- Select a ward.
- Display its available rooms.
- Select a room.
- View total, occupied and available beds.
- Switch between rooms before selecting a bed.
- Assign only available beds.

## 5. Discharge Management

- Manage inpatient discharge.
- Update admission and patient status.
- Release the assigned bed after discharge.
- Update bed availability.
- Preserve previous admission records.
- Support future readmission using the same patient ID.

## 6. Patient History

- Maintain patient information across multiple visits.
- Keep previous admission records.
- Preserve discharge history.
- Associate multiple admissions with one patient.
- Allow historical patient information to remain accessible.

## 7. Patient Delete and Restore

- Support deletion of patient records using the application's deletion workflow.
- Preserve records through soft deletion where applicable.
- Restrict deletion when a patient is currently admitted.
- Support restoring deleted patient records.
- Maintain data integrity when records are restored.

## 8. Doctor and Department Association

- Associate patients with doctors and departments.
- Support doctor selection during patient-related workflows.
- Filter patient records using doctor and department information.

## 9. Ward and Bed Allocation

- Manage wards used in patient admissions.
- Organize beds by ward and room.
- Track available, occupied, cleaning and maintenance statuses.
- Display actual ward capacity based on assigned beds.
- Prevent duplicate ward numbers.
- Restrict ward deactivation when occupied beds exist.

## 10. Dashboard

A centralized view of patient-related activity.

- Patient statistics.
- Registered patient information.
- Admitted and discharged patient information.
- Patient-related operational overview.

## 11. Notifications

- View application notifications.
- Access relevant patient-related updates.
- Interact with notifications through the application interface.

## 12. Application Settings

- Manage supported application preferences.
- Configure available notification preferences.
- Maintain user-facing application settings.

---

# Patient Journey Workflow

```text
                  JeevCare
                      |
                Search Patient
                      |
              Existing Patient?
                 /        \
               Yes         No
                |           |
         Retrieve Record   Register Patient
                |           |
                |       Generate Patient ID
                |           |
                +-----+-----+
                      |
                Patient Record
                      |
              Outpatient / Inpatient
                      |
              Doctor & Department
                      |
                  Admission
                      |
                 Select Ward
                      |
                 Select Room
                      |
             Select Available Bed
                      |
                Patient Admitted
                      |
                Discharge Process
                      |
                Release Bed
                      |
             Preserve Patient History
                      |
                Future Visit
                      |
                 Readmission
                      |
             Reuse Patient ID
```

---

# Data Integrity and Validation

- Each patient has a unique patient identity.
- Multiple admissions can belong to the same patient.
- Patient records and admission records are maintained separately.
- Previous admission and discharge history is preserved.
- Duplicate ward numbers are rejected.
- Bed allocation is restricted to available beds.
- Ward capacity is initialized during ward creation.
- Existing ward capacity is preserved during updates.
- Ward deactivation is restricted when occupied beds exist.
- Patient deletion follows the application's deletion rules.

# Project Structure

```text
JeevCare/
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

# Run Locally

## Prerequisites

- Java 23
- Maven
- Node.js and npm
- TiDB Cloud or a compatible MySQL database

## 1. Clone the Repository

```bash
git clone https://github.com/Srujana1005/JeevCare.git
cd JeevCare
```

## 2. Start the Backend

```bash
cd backend
```

Configure the database connection and credentials in the backend application configuration.

Do not commit passwords or secrets to GitHub.

Run:

```bash
mvn spring-boot:run
```

Backend:

```text
http://localhost:8080
```

## 3. Start the Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Configure the API URL:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Start the application:

```bash
npm run dev
```

Open the local URL displayed by Vite.

# Database and Deployment

JeevCare uses TiDB Cloud for persistent data storage. The backend uses Spring Data JPA and Hibernate for database operations.

- Frontend: Vercel
- Backend: Render
- Database: TiDB Cloud

**Live Application:** https://jeev-care.vercel.app/

# Application Screenshots

- Dashboard
- <img width="1917" height="978" alt="image" src="https://github.com/user-attachments/assets/52757ff6-30e6-4a95-bfc9-08a0008a2a57" />

- Patient registration
- <img width="1911" height="952" alt="image" src="https://github.com/user-attachments/assets/6c1f1859-0374-4ea9-a3da-2c0a9983e058" />

- Patient list and filters
- <img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/86c1c78a-1e14-4c15-8e3d-63145f332c83" />

- Patient details and history
- <img width="1917" height="957" alt="image" src="https://github.com/user-attachments/assets/1bd699a8-5260-4419-89f2-40561f3c08ea" />

- Admission workflow
- <img width="1916" height="962" alt="image" src="https://github.com/user-attachments/assets/1d11669e-2b7c-4cbd-9c36-ba55d9797192" />

- Ward, room and bed selection
- <img width="1917" height="977" alt="image" src="https://github.com/user-attachments/assets/60ecebad-bfa2-4757-a052-06879c232e23" />
<img width="1917" height="987" alt="image" src="https://github.com/user-attachments/assets/56f9e6b8-245a-447f-90f7-289471ed7528" />


- Discharge and readmission
- <img width="1917" height="917" alt="image" src="https://github.com/user-attachments/assets/f6d82b7e-00f6-4c56-a601-f223544a6023" />

- Delete and restore
- <img width="1917" height="981" alt="image" src="https://github.com/user-attachments/assets/80df45a8-e934-461b-85f9-bcde9d4e4b12" />

- Notifications
- <img width="1917" height="966" alt="image" src="https://github.com/user-attachments/assets/282cd82c-6dcd-4fb8-9c4a-f3d25acde3b4" />

- Application settings
- <img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/c8282c2b-cafb-4320-9e3d-c51010bc7f52" />


# Author

**Srujana B**

GitHub: https://github.com/Srujana1005

---

**JeevCare – Simplifying Patient Care.**
