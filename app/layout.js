
import "./globals.css";

export const metadata = {
  title: "EduManage | Student Management System",
  description: "Education and Student Management Platform",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
