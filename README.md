# EduManage – Student Management System

## Project Overview

EduManage is a web-based Student Management System designed to simplify and organize educational institution activities through a centralized platform.

The system provides separate access for Admin, Teachers and Students, with role-based permissions.

## Technologies Used

- Frontend: Next.js, React.js, JavaScript
- Backend: Next.js API Routes
- Database: PostgreSQL
- ORM: Prisma
- Authentication: JWT and secure HTTP-only cookies
- Styling: Tailwind CSS
- Icons: Lucide React

## Main Modules

1. Student Management
2. Teacher Management
3. Attendance Management
4. Examination Management
5. Fee Management
6. User Management
7. Student Portal
8. Teacher Portal
9. Admin Analytics Dashboard
10. Reports and Exports
11. Notifications and Alerts

## User Roles

### Admin
- Manage students and teachers.
- Manage attendance, examinations and fees.
- Manage system users.
- View analytics and reports.
- Publish notifications.

### Teacher
- Access permitted student and academic modules.
- View notifications intended for teachers.

### Student
- Access personal attendance, examination and fee information.
- View notifications intended for students.

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd edumanage
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file and configure your PostgreSQL database connection and authentication secret.

Example:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/edumanage_db"
JWT_SECRET="YOUR_SECRET_KEY"
```

Use your actual credentials. Never upload `.env` or real passwords to GitHub.

### 4. Run database migrations

```bash
npx prisma migrate dev
npx prisma generate
```

### 5. Start the application

```bash
npm run dev
```

Open:

http://localhost:3000

## Production Build

```bash
npm run build
npm start
```

## Project Objective

The main objective of EduManage is to reduce manual administrative work, improve record management, provide organized academic information and simplify communication between administrators, teachers and students.

## Future Scope

- Email and SMS notifications.
- Online fee payment integration.
- Advanced analytics and reports.
- Mobile application.
- Cloud deployment and backup.

## Developer

EduManage – Academic Project

**Note:** Update this README with your actual repository URL, screenshots and verified project features before submission.
