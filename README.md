Student Management App – React + Node.js

A full-stack Student Management application built with React (Material UI, Redux Toolkit) for frontend and Node.js + Express + MongoDB for backend. The app allows admin users to manage students, upload profile pictures, send email notifications, and provides protected routes using JWT authentication.

🚀 Features

🔐 Login & Authentication
Admin & student login using JWT tokens. Passwords are securely hashed with bcrypt.

🧑‍🎓 Student CRUD (Admin only)

Add student with profile picture and auto-generated password.

Update student info and profile picture.

Delete student.

Password sent to student's email using Nodemailer.

📋 Student Listing & Pagination

Grid view of students.

Pagination implemented with backend API.

Search by name or roll number.

🖼️ Profile Picture Upload

Multer used for handling file uploads.

Images stored in backend /uploads/profile-pics folder.

⚡ Protected Routes

Admin only routes for managing students.

Students can only access their own data.

🛠️ State Management

Redux Toolkit + Async Thunks

Fetch API for backend communication.

🧰 Tech Stack

Frontend: React, Redux Toolkit, Material UI, Protected Routes, Fetch API

Backend: Node.js, Express, MongoDB, Mongoose, Multer, Nodemailer, JWT

Utilities: bcrypt, express-validator, dotenv

📂 Folder Structure
student-management-app/
├── backend/
│   ├── controllers/           # Route controllers
│   ├── middlewares/           # auth, role, mailer, etc.
│   ├── models/                # Mongoose models (Student)
│   ├── routes/                # Express routes
│   ├── uploads/
│   │   └── profile-pics/      # Uploaded images
│   ├── backend.js             # Express server entry
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/        # React components (StudentList, Forms, etc.)
│   │   ├── redux/             # Redux slices + store
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── .gitignore
└── README.md

### 🖼️ Screenshots

#### 1. Student List
![Student List](frontend/src/assets/student-list.png)

#### 2. Add Student
![Add Student](frontend/src/assets/add-student.png)

#### 3. Update Student
![Update Student](frontend/src/assets/update-student.png)

#### 4. Delete Student
![Delete Student](frontend/src/assets/delete-student.png)

#### 5. Login Screen
![Login](frontend/src/assets/login.png)

#### 6. Search By Name and RollNumber
![Search](frontend/src/assets/search.png)

#### 7. View Student 
![View Student](frontend/src/assets/view-details.png)

🔧 Installation & Setup

Clone the repo:

git clone <your-repo-url>
cd student-management-app


Install dependencies:

# For root concurrently setup
npm install concurrently --save-dev

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install


Setup environment variables (backend .env):

MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>

▶️ Running the App

Run both frontend and backend concurrently from root:

npm run start


Backend runs on: http://localhost:5000

Frontend runs on: http://localhost:3000

Make sure your .env variables are properly configured.

📌 API Endpoints (Backend)
Route	Method	Access	Description
/api/students/login	POST	Public	Login user (Admin or Student)
/api/students/list	GET	Protected	Get paginated list of students
/api/students/:id	GET	Protected	Get single student by ID
/api/students/add	POST	Admin	Add a new student
/api/students/:id	PUT	Admin	Update student
/api/students/:id	DELETE	Admin	Delete student
🔑 Notes

Passwords are hashed using bcrypt.

Profile pictures are stored in /backend/uploads/profile-pics/ folder.

Emails sent to students contain their temporary passwords.

Protected routes use JWT; include token in Authorization: Bearer <token> header.