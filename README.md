# Student-Teacher Management System

A full-stack web application for managing students, teachers, courses, and enrollments with a modern React frontend and Node.js backend.

## 🚀 Features

- **Dashboard**: Overview statistics and analytics
- **Student Management**: CRUD operations with profile images
- **Teacher Management**: Manage teacher profiles and assignments
- **Course Management**: Create and manage courses
- **Enrollment System**: Track student course enrollments
- **Teacher-Course Assignments**: Assign teachers to courses
- **Dark/Light Theme**: Toggle between themes
- **Responsive Design**: Mobile-friendly interface

## 🛠️ Tech Stack

**Frontend:**
- React 19 with Vite
- TailwindCSS 4
- React Router DOM
- Axios for API calls
- React Hot Toast for notifications

**Backend:**
- Node.js with Express
- PostgreSQL database
- Multer for file uploads
- Helmet for security
- Rate limiting protection

## 📋 Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Pralay2605Q/student-teacher-system.git
   cd student-teacher-system
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Database Setup**
   - Create a PostgreSQL database named `student_teacher_db`
   - Run the initialization script:
   ```bash
   psql -U postgres -d student_teacher_db -f backend/init_database.sql
   ```

5. **Environment Configuration**
   - Copy `backend/.env.example` to `backend/.env`
   - Update database credentials and other settings

## 🚀 Running the Application

1. **Start Backend Server**
   ```bash
   cd backend
   npm run dev
   ```
   Server runs on http://localhost:5000

2. **Start Frontend Development Server**
   ```bash
   cd frontend
   npm run dev
   ```
   Application runs on http://localhost:5173

## 📁 Project Structure

```
student-teacher-system/
├── backend/
│   ├── controllers/     # Route handlers
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── middleware/     # Custom middleware
│   ├── uploads/        # File uploads
│   └── server.js       # Entry point
├── frontend/
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── pages/      # Page components
│   │   ├── api/        # API calls
│   │   └── contexts/   # React contexts
│   └── public/         # Static assets
└── README.md
```

## 🔐 Authentication

⚠️ **Demo Project Notice**: This project uses simplified authentication for demonstration purposes. Any username/password (**Admin**) combination will work for login.

For production implementation:
- JWT token authentication
- Password hashing with bcrypt
- Secure route protection
- Input validation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🚠 Demo Project Disclaimer

**This is a portfolio/interview demonstration project** showcasing full-stack development skills.

**Not production-ready features:**
- Simplified authentication (demo purposes)
- Basic file upload validation
- Minimal input validation
- Sample data included

**Production enhancements needed:**
- JWT authentication with password hashing
- Comprehensive input validation
- Enhanced file security
- Error logging and monitoring

## 📞 Support

For support, email pralaykrishn321@gmail.com or create an issue on GitHub.
