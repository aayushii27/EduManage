# EduManage – Student Management System

EduManage is a full-stack web-based Student Management System designed to simplify and digitalize educational institution activities.

## Features

- Student Management
- Teacher Management
- Attendance Management
- Examination Management
- Fees Management
- Authentication and Role-Based Access
- User Management
- Admin Analytics Dashboard
- Student Portal
- Teacher Portal
- Reports and CSV Export
- Notifications and Alerts

## Technologies Used

- Next.js 16
- React.js
- JavaScript
- Tailwind CSS 4
- PostgreSQL
- Prisma ORM
- Node.js
- Lucide React

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/aayushii27/EduManage.git
cd EduManage
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file and configure your PostgreSQL database connection and application authentication secret.

Do not commit your `.env` file.

### 4. Set up the database

```bash
npx prisma generate
npx prisma migrate deploy
```

### 5. Start the application

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Project Structure

```text
edumanage/
├── app/
├── components/
├── lib/
├── prisma/
├── public/
├── package.json
└── README.md
```

## Testing

The project modules and functional test cases were tested successfully during development.

## Future Enhancements

- Online fee payment integration
- Email and SMS notifications
- Mobile application support
- Advanced analytics
- Cloud deployment

## Author

**Aayushi Gurav**

## License

This project is available for educational and internship purposes.
