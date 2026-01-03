
import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataProvider';
import type { Role, User } from '../../types';

const AddUserModal: React.FC<{ onClose: () => void; }> = ({ onClose }) => {
    const { createUserByAdmin } = useContext(DataContext);
    const [name, setName] = useState('');
    const [employeeId, setEmployeeId] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<Role>('Employee');
    const [error, setError] = useState('');
    const [createdUserData, setCreatedUserData] = useState<{ user: User, password: string } | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!name || !employeeId || !email) {
            setError('Please fill out all required fields.');
            return;
        }
        try {
            const { user, plainPassword } = createUserByAdmin({ name, employeeId, email, role });
            setCreatedUserData({user, password: plainPassword});
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred.');
        }
    };
    
    const inputClasses = "w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary transition";

    if (createdUserData) {
        return <UserCreatedModal user={createdUserData.user} password={createdUserData.password} onClose={onClose} />;
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <form onSubmit={handleSubmit}>
                    <div className="p-6">
                        <h3 className="text-xl font-semibold text-brand-text mb-4">Add New Employee</h3>
                        {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input type="text" value={name} onChange={e => setName(e.target.value)} className={inputClasses} required />
                            </div>
                             <div>
                                <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                                <input type="text" value={employeeId} onChange={e => setEmployeeId(e.target.value)} className={inputClasses} required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClasses} required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select value={role} onChange={e => setRole(e.target.value as Role)} className={inputClasses}>
                                    <option value="Employee">Employee</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 flex justify-end space-x-2 rounded-b-lg">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-brand-primary text-white rounded-md hover:bg-brand-secondary">Create User</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const UserCreatedModal: React.FC<{ user: User; password: string; onClose: () => void; }> = ({ user, password, onClose }) => {
    const [copied, setCopied] = useState(false);
    const copyToClipboard = () => {
        navigator.clipboard.writeText(password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                <h3 className="text-xl font-semibold text-brand-text mb-2">User Created Successfully!</h3>
                <p className="text-gray-600 mb-4">Share these temporary credentials with the new employee. They must change their password on first login.</p>
                <div className="space-y-2 bg-gray-50 p-4 rounded-md">
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Login ID:</strong> {user.loginId}</p>
                    <div className="flex items-center justify-between">
                        <p><strong>Password:</strong> <span className="font-mono bg-gray-200 px-2 py-1 rounded">{password}</span></p>
                        <button onClick={copyToClipboard} className="text-sm px-3 py-1 bg-brand-secondary text-white rounded-md hover:bg-brand-primary">
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                    </div>
                </div>
                 <div className="text-right mt-6">
                    <button onClick={onClose} className="px-4 py-2 bg-brand-primary text-white rounded-md hover:bg-brand-secondary">Close</button>
                 </div>
            </div>
        </div>
    )
};

export default AddUserModal;
