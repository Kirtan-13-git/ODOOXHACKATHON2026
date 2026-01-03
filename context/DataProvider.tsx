
import React, { createContext, useState, useEffect, ReactNode } from 'react';
import type { User, Salary, AttendanceRecord, LeaveRequest, Role } from '../types';
import { LeaveStatus, AttendanceStatus, LeaveType } from '../types';

// --- MOCK DATA ---
const initialUsers: User[] = [
    {
        id: '1',
        employeeId: 'EMP001',
        loginId: 'DFADUS20240001',
        name: 'Admin User',
        email: 'admin@dayflow.com',
        password: 'password',
        role: 'Admin',
        profilePicture: 'https://i.pravatar.cc/150?u=admin@dayflow.com',
        address: '123 Admin Way, Suite 100, Management City, 54321',
        phone: '555-0101',
        jobTitle: 'HR Manager',
        department: 'Human Resources',
        createdAt: new Date(2024, 0, 1).toISOString(),
        mustChangePassword: false,
        company: 'Dayflow Inc.',
        location: 'Headquarters',
        dateOfBirth: '1985-05-20',
        nationality: 'American',
        personalEmail: 'admin.user@personal.com',
        gender: 'Female',
        maritalStatus: 'Married',
        dateOfJoining: '2020-01-15',
        bankName: 'Global Bank',
        accountNumber: 'xxxx-xxxx-xxxx-1111',
        ifscCode: 'GBIN000123',
        panNumber: 'ABCDE1234F',
        uanNumber: '100987654321',
        resume: 'Experienced HR Manager with over 10 years in the tech industry. Skilled in recruitment, employee relations, and HR policy development.'
    },
    {
        id: '2',
        employeeId: 'EMP002',
        loginId: 'DFJADO20240002',
        name: 'Jane Doe',
        email: 'jane.doe@dayflow.com',
        password: 'password',
        role: 'Employee',
        profilePicture: 'https://i.pravatar.cc/150?u=jane.doe@dayflow.com',
        address: '456 Employee Ave, Apt 2B, Worker Town, 12345',
        phone: '555-0102',
        jobTitle: 'Software Engineer',
        department: 'Technology',
        createdAt: new Date(2024, 0, 2).toISOString(),
        mustChangePassword: false,
        company: 'Dayflow Inc.',
        managerId: '1',
        location: 'Remote',
        dateOfBirth: '1992-11-12',
        nationality: 'Canadian',
        personalEmail: 'jane.d@personal.com',
        gender: 'Female',
        maritalStatus: 'Single',
        dateOfJoining: '2022-06-01',
        bankName: 'People\'s Trust',
        accountNumber: 'xxxx-xxxx-xxxx-2222',
        ifscCode: 'PTRU000456',
        panNumber: 'FGHIJ5678K',
        uanNumber: '100123456789',
        resume: 'Full-stack software engineer specializing in React and Node.js. Passionate about building scalable and user-friendly web applications.'
    },
     {
        id: '3',
        employeeId: 'EMP003',
        loginId: 'DFJOSM20240003',
        name: 'John Smith',
        email: 'john.smith@dayflow.com',
        password: 'password',
        role: 'Employee',
        profilePicture: 'https://i.pravatar.cc/150?u=john.smith@dayflow.com',
        address: '789 Worker Blvd, Worker Town, 12345',
        phone: '555-0103',
        jobTitle: 'UX Designer',
        department: 'Design',
        createdAt: new Date(2024, 1, 15).toISOString(),
        mustChangePassword: false,
        company: 'Dayflow Inc.',
        managerId: '1',
        location: 'Headquarters',
        dateOfBirth: '1990-08-30',
        nationality: 'British',
        personalEmail: 'john.smith.ux@personal.com',
        gender: 'Male',
        maritalStatus: 'Single',
        dateOfJoining: '2021-09-20',
        bankName: 'Commerce Bank',
        accountNumber: 'xxxx-xxxx-xxxx-3333',
        ifscCode: 'CBIN000789',
        panNumber: 'KLMNO9012L',
        uanNumber: '100246813579',
        resume: 'Creative UX Designer with a focus on user-centered design principles. Proficient in Figma, Sketch, and Adobe Creative Suite.'
    },
];

const initialSalaries: Salary[] = [
    { 
        userId: '1', 
        baseSalary: 35000,
        houseRentAllowance: 17500,
        standardAllowance: 5834,
        performanceBonus: 2917,
        leaveTravelAllowance: 2917,
        fixedAllowance: 4084,
        employeePF: 4200,
        employerPF: 4200,
        professionalTax: 200,
    },
    { 
        userId: '2', 
        baseSalary: 25000,
        houseRentAllowance: 12500,
        standardAllowance: 4167,
        performanceBonus: 2082.50,
        leaveTravelAllowance: 2082.50,
        fixedAllowance: 2918,
        employeePF: 3000,
        employerPF: 3000,
        professionalTax: 200,
    },
    { 
        userId: '3', 
        baseSalary: 30000,
        houseRentAllowance: 15000,
        standardAllowance: 5000,
        performanceBonus: 2500,
        leaveTravelAllowance: 2500,
        fixedAllowance: 3500,
        employeePF: 3600,
        employerPF: 3600,
        professionalTax: 200,
    },
];

const today = new Date();
const yesterday = new Date();
yesterday.setDate(today.getDate() - 1);

const todayStr = today.toISOString().split('T')[0];
const yesterdayStr = yesterday.toISOString().split('T')[0];


const initialAttendance: AttendanceRecord[] = [
    // Yesterday's Records
    { id: 'a1', userId: '1', date: yesterdayStr, status: AttendanceStatus.PRESENT, checkIn: '09:05', checkOut: '17:35' },
    { id: 'a2', userId: '2', date: yesterdayStr, status: AttendanceStatus.PRESENT, checkIn: '08:58', checkOut: '18:05' }, // > 8 hours
    { id: 'a3', userId: '3', date: yesterdayStr, status: AttendanceStatus.ABSENT },

    // Today's Records
    { id: 'a4', userId: '1', date: todayStr, status: AttendanceStatus.PRESENT, checkIn: '09:15', checkOut: '17:00' }, // < 8 hours
    { id: 'a5', userId: '2', date: todayStr, status: AttendanceStatus.PRESENT, checkIn: '09:01', checkOut: '19:00' }, // Extra hours
    { id: 'a6', userId: '3', date: todayStr, status: AttendanceStatus.PRESENT, checkIn: '10:00' }, // Only checked in
];


const initialLeaves: LeaveRequest[] = [
    { id: 'l1', userId: '2', leaveType: LeaveType.PAID, startDate: '2024-08-01', endDate: '2024-08-02', remarks: 'Vacation', status: LeaveStatus.APPROVED, adminComments: 'Enjoy!' },
    { id: 'l2', userId: '3', leaveType: LeaveType.SICK, startDate: new Date().toISOString().split('T')[0], endDate: new Date().toISOString().split('T')[0], remarks: 'Feeling unwell', status: LeaveStatus.APPROVED },
];

// --- CONTEXT TYPE DEFINITION ---
interface DataContextType {
    user: User | null;
    users: User[];
    salaries: Salary[];
    attendanceRecords: AttendanceRecord[];
    leaveRequests: LeaveRequest[];
    viewingUserId: string | null;
    setViewingUserId: React.Dispatch<React.SetStateAction<string | null>>;
    login: (identifier: string, pass: string) => void;
    logout: () => void;
    createUserByAdmin: (newUser: Omit<User, 'id' | 'password' | 'profilePicture' | 'address' | 'phone' | 'jobTitle' | 'department' | 'createdAt' | 'loginId'>) => { user: User; plainPassword: string };
    changePassword: (userId: string, newPassword: string) => void;
    updateUser: (updatedUser: User) => void;
    addAttendance: (record: AttendanceRecord) => void;
    addLeaveRequest: (request: LeaveRequest) => void;
    updateLeaveRequest: (id: string, status: LeaveStatus, comments?: string) => void;
    updateSalary: (salary: Salary) => void;
}

// --- CREATE CONTEXT ---
export const DataContext = createContext<DataContextType>({} as DataContextType);

// --- HELPER HOOK FOR LOCAL STORAGE ---
const useStickyState = <T,>(defaultValue: T, key: string): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [value, setValue] = useState<T>(() => {
    try {
        const stickyValue = window.localStorage.getItem(key);
        return stickyValue !== null
          ? JSON.parse(stickyValue)
          : defaultValue;
    } catch (error) {
        console.error(`Error parsing localStorage key "${key}":`, error);
        return defaultValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
};

// --- DATA PROVIDER COMPONENT ---
export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useStickyState<User | null>(null, 'dayflow-user');
    const [users, setUsers] = useStickyState<User[]>(initialUsers, 'dayflow-users');
    const [salaries, setSalaries] = useStickyState<Salary[]>(initialSalaries, 'dayflow-salaries');
    const [attendanceRecords, setAttendanceRecords] = useStickyState<AttendanceRecord[]>(initialAttendance, 'dayflow-attendance');
    const [leaveRequests, setLeaveRequests] = useStickyState<LeaveRequest[]>(initialLeaves, 'dayflow-leaves');
    const [viewingUserId, setViewingUserId] = useState<string | null>(null);

    const login = (identifier: string, pass: string) => {
        const foundUser = users.find(u => (u.email === identifier || u.loginId === identifier) && u.password === pass);
        if (foundUser) {
            setUser(foundUser);
        } else {
            throw new Error("Invalid credentials");
        }
    };

    const logout = () => {
        setUser(null);
        setViewingUserId(null);
    };

    const generateRandomPassword = (length = 10) => {
        const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";
        let password = "";
        for (let i = 0, n = charset.length; i < n; ++i) {
            password += charset.charAt(Math.floor(Math.random() * charset.length));
        }
        return password;
    };

    const createUserByAdmin = (newUser: Omit<User, 'id' | 'password' | 'profilePicture' | 'address' | 'phone' | 'jobTitle' | 'department' | 'createdAt' | 'loginId'>) => {
        if (users.some(u => u.email === newUser.email)) {
            throw new Error("User with this email already exists.");
        }
        if (users.some(u => u.employeeId === newUser.employeeId)) {
            throw new Error("User with this Employee ID already exists.");
        }

        const now = new Date();
        const year = now.getFullYear();
        
        const companyPrefix = 'DF';
        const nameParts = newUser.name.split(' ');
        const firstName = nameParts[0] || '';
        const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
        const nameCode = `${firstName.slice(0, 2)}${lastName.slice(0, 2)}`.toUpperCase();
        
        const usersInSameYear = users.filter(u => new Date(u.createdAt).getFullYear() === year).length;
        const serialNumber = (usersInSameYear + 1).toString().padStart(4, '0');
        
        const loginId = `${companyPrefix}${nameCode}${year}${serialNumber}`;

        const plainPassword = generateRandomPassword();
        const userToSave: User = {
            ...newUser,
            id: String(Date.now()),
            loginId: loginId,
            password: plainPassword,
            profilePicture: `https://i.pravatar.cc/150?u=${newUser.email}`,
            mustChangePassword: true,
            address: '',
            phone: '',
            jobTitle: '',
            department: '',
            createdAt: now.toISOString(),
            company: 'Dayflow Inc.',
            location: 'Remote',
            dateOfJoining: now.toISOString().split('T')[0],
        };
        setUsers(prev => [...prev, userToSave]);

        const newSalary: Salary = {
            userId: userToSave.id,
            baseSalary: 20000,
            houseRentAllowance: 10000,
            standardAllowance: 3333,
            performanceBonus: 1667,
            leaveTravelAllowance: 1667,
            fixedAllowance: 2333,
            employeePF: 2400,
            employerPF: 2400,
            professionalTax: 200,
        };
        setSalaries(prev => [...prev, newSalary]);

        return { user: userToSave, plainPassword };
    };

    const changePassword = (userId: string, newPassword: string) => {
        let updatedUser: User | null = null;
        setUsers(prev => prev.map(u => {
            if (u.id === userId) {
                updatedUser = { ...u, password: newPassword, mustChangePassword: false };
                return updatedUser;
            }
            return u;
        }));
        
        if (user?.id === userId && updatedUser) {
            setUser(updatedUser);
        }
    };

    const updateUser = (updatedUser: User) => {
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
        if (user?.id === updatedUser.id) {
            setUser(updatedUser);
        }
    };

    const addAttendance = (record: AttendanceRecord) => {
        setAttendanceRecords(prev => {
            const existing = prev.find(r => r.userId === record.userId && r.date === record.date);
            if (existing) {
                return prev.map(r => r.id === existing.id ? { ...existing, ...record } : r);
            }
            return [...prev, { ...record, id: String(Date.now()) }];
        });
    };
    
    const addLeaveRequest = (request: LeaveRequest) => {
        setLeaveRequests(prev => [...prev, { ...request, id: String(Date.now()) }]);
    };
    
    const updateLeaveRequest = (id: string, status: LeaveStatus, comments?: string) => {
        setLeaveRequests(prev => prev.map(r => r.id === id ? { ...r, status, adminComments: comments || r.adminComments } : r));
    };

    const updateSalary = (salary: Salary) => {
        setSalaries(prev => prev.map(s => s.userId === salary.userId ? salary : s));
    };

    const value = {
        user,
        users,
        salaries,
        attendanceRecords,
        leaveRequests,
        viewingUserId,
        setViewingUserId,
        login,
        logout,
        createUserByAdmin,
        changePassword,
        updateUser,
        addAttendance,
        addLeaveRequest,
        updateLeaveRequest,
        updateSalary,
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
