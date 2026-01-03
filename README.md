Odoo-x-GCET-Hackathon-26


# Dayflow - Human Resource Management System (HRMS)

**Every workday, perfectly aligned.**

---

## 📋 Overview

Dayflow HRMS is a web-based human resource management system designed to digitize and streamline core HR operations. It supports employee onboarding, profile management, attendance tracking, leave management, payroll visibility, and approval workflows for admins and HR officers.

## ✨ Features

### 🔐 Authentication & Authorization
- Secure sign-up and sign-in with email verification
- Role-based access control (Admin/HR vs Employee)
- Password security enforcement

### 📊 Dashboards
- **Employee Dashboard**: Quick access to profile, attendance, leave requests, and recent activity
- **Admin/HR Dashboard**: Employee list, attendance records, leave approvals, and employee switching

### 👤 Employee Profile Management
- View personal details, job info, salary structure, and documents
- Limited self-editing (address, phone, profile picture)
- Full editing capabilities for admins

### 📅 Attendance Management
- Daily and weekly attendance views
- Check-in/check-out functionality
- Status tracking: Present, Absent, Half-day, Leave
- Role-based visibility (self vs all employees)

### 🏖 Leave & Time-Off Management
- Employees can apply for leave (Paid, Sick, Unpaid)
- Leave request workflow: Pending → Approved/Rejected
- Admin/HR can review, approve, reject, and comment

### 💰 Payroll Management
- Employees can view read-only payroll details
- Admins can view and update salary structures

## 👥 User Roles

| Role        | Description                                                                 |
|-------------|-----------------------------------------------------------------------------|
| **Admin/HR** | Manages employees, approves leave & attendance, views and updates payroll   |
| **Employee** | Views personal profile, attendance, applies for leave, views salary details |

## 🚀 Getting Started

### Prerequisites
- Node.js (if applicable)
- Database (e.g., PostgreSQL, MySQL)
- Package manager (npm/yarn)

### Installation
1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/dayflow-hrms.git
