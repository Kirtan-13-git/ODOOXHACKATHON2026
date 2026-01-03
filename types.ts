
export type Role = 'Admin' | 'Employee';

export interface User {
  id: string;
  employeeId: string;
  loginId?: string;
  name: string;
  email: string;
  password?: string; // Should not be passed to client in real app
  role: Role;
  profilePicture: string;
  address: string;
  phone: string;
  jobTitle: string;
  department: string;
  createdAt: string; // ISO String
  mustChangePassword?: boolean;

  // New fields for Profile Page
  company?: string;
  managerId?: string;
  location?: string;
  dateOfBirth?: string;
  nationality?: string;
  personalEmail?: string;
  gender?: 'Male' | 'Female' | 'Other';
  maritalStatus?: 'Single' | 'Married' | 'Other';
  dateOfJoining?: string;
  resume?: string; // Placeholder for resume text or URL

  // Security Info (only visible to user)
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  panNumber?: string;
  uanNumber?: string;
}

export interface Salary {
  userId: string;
  baseSalary: number;
  houseRentAllowance: number;
  standardAllowance: number;
  performanceBonus: number;
  leaveTravelAllowance: number;
  fixedAllowance: number;
  employeePF: number;
  employerPF: number;
  professionalTax: number;
}


export enum AttendanceStatus {
  PRESENT = 'Present',
  ABSENT = 'Absent',
  HALF_DAY = 'Half-day',
  LEAVE = 'Leave',
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkIn?: string; // HH:mm
  checkOut?: string; // HH:mm
}

export enum LeaveType {
  PAID = 'Paid',
  SICK = 'Sick',
  UNPAID = 'Unpaid',
}

export enum LeaveStatus {
  PENDING = 'Pending',
  APPROVED = 'Approved',
  REJECTED = 'Rejected',
}

export interface LeaveRequest {
  id: string;
  userId: string;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  remarks: string;
  status: LeaveStatus;
  adminComments?: string;
}