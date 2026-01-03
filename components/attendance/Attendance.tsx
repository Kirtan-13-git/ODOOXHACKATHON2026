
import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../../context/DataProvider';
import { AttendanceStatus } from '../../types';
import Card, { CardContent, CardHeader } from '../ui/Card';
import { SearchIcon, ChevronLeftIcon, ChevronRightIcon } from '../Icons';

const Attendance: React.FC = () => {
    const { user } = useContext(DataContext);
    if (!user) return null;
    return user.role === 'Admin' ? <AdminAttendanceView /> : <EmployeeAttendanceView />;
};


// --- ADMIN VIEW ---
const AdminAttendanceView: React.FC = () => {
    const { users, attendanceRecords } = useContext(DataContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date());

    const handleDateChange = (days: number) => {
        setSelectedDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(prev.getDate() + days);
            return newDate;
        });
    };

    const handleDateSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const date = new Date(e.target.value);
        // Adjust for timezone offset
        const userTimezoneOffset = date.getTimezoneOffset() * 60000;
        setSelectedDate(new Date(date.getTime() + userTimezoneOffset));
    };

    const yyyymmdd = selectedDate.toISOString().split('T')[0];

    const attendanceData = useMemo(() => {
        const standardWorkMinutes = 8 * 60; // 8 hours

        const calculateDuration = (start?: string, end?: string) => {
            if (!start || !end) return { totalMinutes: 0, display: '--:--' };
            const [startHour, startMinute] = start.split(':').map(Number);
            const [endHour, endMinute] = end.split(':').map(Number);
            const startTime = startHour * 60 + startMinute;
            const endTime = endHour * 60 + endMinute;
            const duration = endTime > startTime ? endTime - startTime : 0;
            const hours = Math.floor(duration / 60).toString().padStart(2, '0');
            const minutes = (duration % 60).toString().padStart(2, '0');
            return { totalMinutes: duration, display: `${hours}:${minutes}` };
        };

        return users
            .filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase()))
            .map(user => {
                const record = attendanceRecords.find(r => r.userId === user.id && r.date === yyyymmdd);
                const workHours = calculateDuration(record?.checkIn, record?.checkOut);
                const extraMinutes = Math.max(0, workHours.totalMinutes - standardWorkMinutes);
                const extraHoursDisplay = `${Math.floor(extraMinutes / 60).toString().padStart(2, '0')}:${(extraMinutes % 60).toString().padStart(2, '0')}`;

                return {
                    userId: user.id,
                    name: user.name,
                    checkIn: record?.checkIn || '--:--',
                    checkOut: record?.checkOut || '--:--',
                    workHours: workHours.display,
                    extraHours: record?.checkIn && record?.checkOut ? extraHoursDisplay : '--:--',
                    status: record?.status
                };
            })
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [users, attendanceRecords, yyyymmdd, searchTerm]);
    
    return (
        <Card>
            <CardHeader>
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <h2 className="text-xl font-semibold text-brand-text">Attendance</h2>
                    <div className="relative w-full md:w-64">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search employee..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md"
                        />
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4 p-2 border-b">
                    <div className="flex items-center gap-2">
                        <button onClick={() => handleDateChange(-1)} className="p-2 rounded-md hover:bg-gray-100"><ChevronLeftIcon className="w-5 h-5" /></button>
                        <button onClick={() => handleDateChange(1)} className="p-2 rounded-md hover:bg-gray-100"><ChevronRightIcon className="w-5 h-5" /></button>
                        <input
                            type="date"
                            value={yyyymmdd}
                            onChange={handleDateSelect}
                            className="p-1 border border-gray-300 rounded-md"
                        />
                        <button onClick={() => setSelectedDate(new Date())} className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-gray-100 text-sm">Today</button>
                    </div>
                     <p className="font-semibold text-brand-text">
                        {selectedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full">
                        <thead className="border-b">
                            <tr>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Emp</th>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Work Hours</th>
                                <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Extra Hours</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                           {attendanceData.map(row => (
                                <tr key={row.userId} className="hover:bg-gray-50">
                                    <td className="py-4 px-4 whitespace-nowrap font-medium text-gray-900">{row.name}</td>
                                    <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.checkIn}</td>
                                    <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.checkOut}</td>
                                    <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.workHours}</td>
                                    <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.extraHours}</td>
                                </tr>
                           ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
};


// --- EMPLOYEE VIEW ---
const EmployeeAttendanceView: React.FC = () => {
    const { user, attendanceRecords } = useContext(DataContext);
    const [view, setView] = useState<'monthly' | 'daily'>('monthly');
    const [currentDate, setCurrentDate] = useState(new Date());
    const selectedUserId = user?.id || '';

    if (!user) return null;

    const changeMonth = (offset: number) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(newDate.getMonth() + offset);
            return newDate;
        });
    };

    const monthGridData = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        const lastDayOfMonth = new Date(year, month + 1, 0);
        const daysInMonth = lastDayOfMonth.getDate();
        const startDayOfWeek = firstDayOfMonth.getDay();

        const grid: (null | { date: Date; record?: any })[] = [];

        for (let i = 0; i < startDayOfWeek; i++) {
            grid.push(null);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = date.toISOString().split('T')[0];
            const record = attendanceRecords.find(a => a.userId === selectedUserId && a.date === dateStr);
            grid.push({ date, record });
        }
        return grid;
    }, [currentDate, attendanceRecords, selectedUserId]);

    const dailyData = useMemo(() => {
        const standardWorkMinutes = 8 * 60;

        const calculateDuration = (start?: string, end?: string) => {
            if (!start || !end) return { totalMinutes: 0, display: '--:--' };
            const [startHour, startMinute] = start.split(':').map(Number);
            const [endHour, endMinute] = end.split(':').map(Number);
            const startTime = startHour * 60 + startMinute;
            const endTime = endHour * 60 + endMinute;
            const duration = endTime > startTime ? endTime - startTime : 0;
            const hours = Math.floor(duration / 60).toString().padStart(2, '0');
            const minutes = (duration % 60).toString().padStart(2, '0');
            return { totalMinutes: duration, display: `${hours}:${minutes}` };
        };

        return attendanceRecords
            .filter(r => r.userId === selectedUserId)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map(record => {
                const workHours = calculateDuration(record.checkIn, record.checkOut);
                const extraMinutes = Math.max(0, workHours.totalMinutes - standardWorkMinutes);
                const extraHoursDisplay = `${Math.floor(extraMinutes / 60).toString().padStart(2, '0')}:${(extraMinutes % 60).toString().padStart(2, '0')}`;
                
                const date = new Date(record.date);
                const userTimezoneOffset = date.getTimezoneOffset() * 60000;
                const localDate = new Date(date.getTime() + userTimezoneOffset);

                return {
                    ...record,
                    displayDate: localDate.toLocaleDateString('en-GB'),
                    workHours: workHours.display,
                    extraHours: record.checkIn && record.checkOut ? extraHoursDisplay : '--:--',
                };
            });
    }, [attendanceRecords, selectedUserId]);
    
    const statusColor = (status?: AttendanceStatus) => {
        switch (status) {
            case AttendanceStatus.PRESENT: return 'bg-green-100 text-green-800';
            case AttendanceStatus.ABSENT: return 'bg-red-100 text-red-800';
            case AttendanceStatus.HALF_DAY: return 'bg-yellow-100 text-yellow-800';
            case AttendanceStatus.LEAVE: return 'bg-blue-100 text-blue-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    return (
        <Card>
            <CardHeader className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">My Attendance Log</h2>
                <div>
                    <button onClick={() => setView('monthly')} className={`px-3 py-1 text-sm rounded-l-md ${view === 'monthly' ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Monthly</button>
                    <button onClick={() => setView('daily')} className={`px-3 py-1 text-sm rounded-r-md ${view === 'daily' ? 'bg-brand-primary text-white' : 'bg-gray-200'}`}>Daily</button>
                </div>
            </CardHeader>
            <CardContent>
                {view === 'monthly' ? (
                     <div>
                        <div className="flex justify-between items-center mb-4">
                            <button onClick={() => changeMonth(-1)} className="p-2 rounded-md hover:bg-gray-100"><ChevronLeftIcon className="w-5 h-5" /></button>
                            <h3 className="text-lg font-semibold">{currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
                            <button onClick={() => changeMonth(1)} className="p-2 rounded-md hover:bg-gray-100"><ChevronRightIcon className="w-5 h-5" /></button>
                        </div>
                        <div className="grid grid-cols-7 gap-1 text-center">
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="font-bold text-xs text-gray-500 py-2">{day}</div>)}
                            {monthGridData.map((day, index) => (
                                <div key={index} className={`h-24 border rounded-md p-1 flex flex-col items-start ${!day ? 'bg-gray-50' : ''}`}>
                                    {day && (
                                        <>
                                            <span className="text-sm font-medium">{day.date.getDate()}</span>
                                            {day.record && (
                                                <div className="mt-1 w-full text-center">
                                                    <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(day.record.status)}`}>
                                                        {day.record.status}
                                                    </span>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full">
                            <thead className="border-b">
                                <tr>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check In</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check Out</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Work Hours</th>
                                    <th className="py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Extra Hours</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                               {dailyData.map(row => (
                                    <tr key={row.id} className="hover:bg-gray-50">
                                        <td className="py-4 px-4 whitespace-nowrap font-medium text-gray-900">{row.displayDate}</td>
                                        <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.checkIn || '--:--'}</td>
                                        <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.checkOut || '--:--'}</td>
                                        <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.workHours}</td>
                                        <td className="py-4 px-4 whitespace-nowrap text-gray-500">{row.extraHours}</td>
                                    </tr>
                               ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};

export default Attendance;
