
import React, { useContext } from 'react';
import { DataContext } from '../../context/DataProvider';
import { User, AttendanceStatus, LeaveStatus } from '../../types';
import { PlaneIcon } from '../Icons';

interface EmployeeCardProps {
    user: User;
    onClick: () => void;
}

const EmployeeCard: React.FC<EmployeeCardProps> = ({ user, onClick }) => {
    const { attendanceRecords, leaveRequests } = useContext(DataContext);
    const todayStr = new Date().toISOString().split('T')[0];

    const getStatus = (): { color: string, icon?: React.ReactNode, text: string } => {
        // Check for approved leave
        const onLeave = leaveRequests.some(req => 
            req.userId === user.id &&
            req.status === LeaveStatus.APPROVED &&
            todayStr >= req.startDate &&
            todayStr <= req.endDate
        );
        if (onLeave) {
            return { color: 'bg-blue-400', icon: <PlaneIcon className="w-2 h-2 text-white" />, text: 'On Leave' };
        }

        // Check for presence
        const todaysAttendance = attendanceRecords.find(rec => rec.userId === user.id && rec.date === todayStr);
        if (todaysAttendance?.status === AttendanceStatus.PRESENT) {
            return { color: 'bg-green-500', text: 'Present' };
        }
        
        // Default to absent
        return { color: 'bg-yellow-400', text: 'Absent' };
    };

    const status = getStatus();

    return (
        <div onClick={onClick} className="relative bg-white border border-gray-200 rounded-lg p-4 flex flex-col items-center text-center cursor-pointer hover:shadow-lg hover:border-brand-secondary transition-all group">
            <div className="absolute top-2 right-2" title={status.text}>
                <span className={`flex items-center justify-center h-4 w-4 rounded-full ${status.color}`}>
                    {status.icon}
                </span>
            </div>
            <img 
                src={user.profilePicture} 
                alt={user.name} 
                className="w-20 h-20 rounded-full mb-3 border-2 border-gray-300 group-hover:border-brand-secondary transition-colors"
            />
            <p className="font-semibold text-brand-text truncate w-full">{user.name}</p>
            <p className="text-xs text-gray-500 truncate w-full">{user.jobTitle || 'Employee'}</p>
        </div>
    );
};

export default EmployeeCard;
