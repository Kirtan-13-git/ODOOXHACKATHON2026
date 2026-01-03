
import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from './context/DataProvider';
import type { Role, User } from './types';
import { AttendanceStatus } from './types';

import AuthScreen from './components/auth/AuthScreen';
import ChangePasswordScreen from './components/auth/ChangePasswordScreen';
import Dashboard from './components/dashboard/Dashboard';
import Profile from './components/profile/Profile';
import Attendance from './components/attendance/Attendance';
import Leave from './components/leave/Leave';
import Payroll from './components/payroll/Payroll';
import { OdooIcon, MenuIcon, XIcon, ChevronDownIcon, CheckCircleIcon } from './components/Icons';

type Page = 'employees' | 'profile' | 'attendance' | 'leave' | 'payroll';

const navLinks: { page: Page; label: string; roles: Role[] }[] = [
  { page: 'employees', label: 'Employees', roles: ['Admin', 'Employee'] },
  { page: 'profile', label: 'My Profile', roles: ['Admin', 'Employee'] },
  { page: 'attendance', label: 'Attendance', roles: ['Admin', 'Employee'] },
  { page: 'leave', label: 'Time Off', roles: ['Admin', 'Employee'] },
  { page: 'payroll', label: 'Payroll', roles: ['Admin', 'Employee'] },
];

interface SidebarContentProps {
    user: User;
    currentPage: Page;
    navigate: (page: Page) => void;
    logout: () => void;
}

const SidebarContent: React.FC<SidebarContentProps> = ({ user, currentPage, navigate, logout }) => (
  <div className="flex flex-col h-full">
    <div className="flex items-center justify-center h-20 border-b border-gray-200">
       <OdooIcon className="h-8 w-auto text-brand-primary" />
    </div>
    <nav className="flex-1 px-4 py-6 space-y-2">
        {navLinks.filter(link => link.roles.includes(user.role)).map(link => (
            <button
                key={link.page}
                onClick={() => navigate(link.page)}
                className={`w-full text-left px-4 py-2 rounded-lg transition-colors duration-200 ${
                    currentPage === link.page
                        ? 'bg-brand-primary text-white'
                        : 'text-gray-600 hover:bg-brand-accent hover:text-brand-primary'
                }`}
            >
                {link.label}
            </button>
        ))}
    </nav>
    <div className="p-4 border-t border-gray-200">
      <button onClick={logout} className="w-full text-left px-4 py-2 rounded-lg text-gray-600 hover:bg-brand-accent hover:text-brand-primary transition-colors duration-200">
        Logout
      </button>
    </div>
  </div>
);

const App: React.FC = () => {
    const { user, logout, setViewingUserId } = useContext(DataContext);
    const [currentPage, setCurrentPage] = useState<Page>('employees');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        // When navigating away from profile, reset the viewing user, unless we are navigating TO profile
        if (currentPage !== 'profile') {
            setViewingUserId(null);
        }
    }, [currentPage, setViewingUserId]);
    
    if (!user) {
        return <AuthScreen />;
    }

    if (user.mustChangePassword) {
        return <ChangePasswordScreen />;
    }

    const navigate = (page: Page) => {
      setCurrentPage(page);
      setSidebarOpen(false);
    }
    
    const viewProfile = (userId: string) => {
        setViewingUserId(userId);
        navigate('profile');
    }

    const renderPage = () => {
        switch (currentPage) {
            case 'employees':
                return <Dashboard viewProfile={viewProfile} />;
            case 'profile':
                return <Profile />;
            case 'attendance':
                return <Attendance />;
            case 'leave':
                return <Leave />;
            case 'payroll':
                return <Payroll />;
            default:
                return <Dashboard viewProfile={viewProfile} />;
        }
    };

    const sidebarProps = { user, currentPage, navigate, logout };

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Desktop Sidebar */}
            <aside className="hidden md:flex md:flex-shrink-0">
                <div className="flex flex-col w-64 bg-white border-r border-gray-200">
                  <SidebarContent {...sidebarProps} />
                </div>
            </aside>

            {/* Mobile Sidebar */}
            <div className={`fixed inset-0 flex z-40 md:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out`}>
              <div className="fixed inset-0 bg-black opacity-30" onClick={() => setSidebarOpen(false)}></div>
              <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
                <div className="absolute top-0 right-0 -mr-12 pt-2">
                  <button onClick={() => setSidebarOpen(false)} className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                    <XIcon className="h-6 w-6 text-white" />
                  </button>
                </div>
                <SidebarContent {...sidebarProps} />
              </div>
            </div>

            <div className="flex flex-col flex-1 w-0 overflow-hidden">
                <header className="relative z-10 flex-shrink-0 flex h-16 bg-white border-b border-gray-200">
                    <button onClick={() => setSidebarOpen(true)} className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-primary md:hidden">
                        <MenuIcon className="h-6 w-6" />
                    </button>
                    <div className="flex-1 px-4 flex justify-between items-center">
                       <OdooIcon className="h-8 w-auto text-brand-primary md:hidden" />
                       <div className="hidden md:block"></div>
                        <div className="flex items-center space-x-4">
                            <CheckInWidget />
                            <ProfileDropdown user={user} viewProfile={viewProfile} logout={logout} />
                        </div>
                    </div>
                </header>

                <main className="flex-1 relative overflow-y-auto focus:outline-none p-4 sm:p-6 lg:p-8">
                  {renderPage()}
                </main>
            </div>
        </div>
    );
};


// --- CHECK-IN WIDGET ---
const CheckInWidget: React.FC = () => {
    const { user, attendanceRecords, addAttendance } = useContext(DataContext);
    const todayStr = new Date().toISOString().split('T')[0];
    const todaysRecord = attendanceRecords.find(a => a.userId === user?.id && a.date === todayStr);

    const handleCheckIn = () => {
        if (!user) return;
        addAttendance({
            id: '', userId: user.id, date: todayStr, status: AttendanceStatus.PRESENT,
            checkIn: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
        });
    };

    const handleCheckOut = () => {
        if (!user || !todaysRecord) return;
        addAttendance({
            ...todaysRecord,
            checkOut: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
        });
    };
    
    const hasCheckedIn = !!todaysRecord?.checkIn;
    const hasCheckedOut = !!todaysRecord?.checkOut;

    return (
        <div className="flex items-center space-x-2 bg-gray-100 p-2 rounded-lg">
             <CheckCircleIcon className={`w-5 h-5 ${hasCheckedIn && !hasCheckedOut ? 'text-green-500' : 'text-red-500'}`}/>
            {hasCheckedIn ? (
                <div className="text-sm text-brand-text">
                    <p className="hidden sm:inline">Since {todaysRecord.checkIn}</p>
                     <button onClick={handleCheckOut} disabled={hasCheckedOut} className="font-semibold text-brand-secondary hover:text-brand-primary disabled:text-gray-400 disabled:cursor-not-allowed">
                        {hasCheckedOut ? `Checked Out` : 'Check Out ->'}
                    </button>
                </div>
            ) : (
                 <button onClick={handleCheckIn} className="text-sm font-medium text-brand-text hover:text-brand-primary">Check In --&gt</button>
            )}
        </div>
    );
};

// --- PROFILE DROPDOWN ---
const ProfileDropdown: React.FC<{ user: User, viewProfile: (userId: string) => void, logout: () => void }> = ({ user, viewProfile, logout }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="flex items-center space-x-2 focus:outline-none">
                 <img src={user.profilePicture} alt="Profile" className="w-10 h-10 rounded-full" />
                 <div className="hidden md:block text-right">
                    <p className="font-medium text-brand-text text-sm">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.role}</p>
                 </div>
                <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
                    <div className="py-1">
                        <button onClick={() => { viewProfile(user.id); setIsOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Profile</button>
                        <button onClick={logout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Log Out</button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default App;
