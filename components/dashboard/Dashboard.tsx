
import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataProvider';
import EmployeeCard from './EmployeeCard';
import { SearchIcon } from '../Icons';
import AddUserModal from '../management/AddUserModal';

interface DashboardProps {
    viewProfile: (userId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ viewProfile }) => {
    const { user, users } = useContext(DataContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    if (!user) return null;

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {isAddModalOpen && <AddUserModal onClose={() => setIsAddModalOpen(false)} />}

            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-brand-text">Employees</h1>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative w-full md:w-64">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search employees..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-300 rounded-lg text-brand-text focus:outline-none focus:ring-2 focus:ring-brand-secondary"
                        />
                    </div>
                    {user.role === 'Admin' && (
                        <button onClick={() => setIsAddModalOpen(true)} className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-secondary transition-colors font-semibold whitespace-nowrap">
                           NEW
                        </button>
                    )}
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {filteredUsers.map(employee => (
                    <EmployeeCard 
                        key={employee.id} 
                        user={employee}
                        onClick={() => viewProfile(employee.id)}
                    />
                ))}
            </div>
        </>
    );
};

export default Dashboard;
