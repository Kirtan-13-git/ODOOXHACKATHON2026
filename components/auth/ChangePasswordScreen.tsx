
import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataProvider';
import { OdooIcon } from '../Icons';

const ChangePasswordScreen: React.FC = () => {
    const { user, changePassword, logout } = useContext(DataContext);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);

        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (user) {
            try {
                changePassword(user.id, newPassword);
                setSuccess('Password changed successfully! You will now be logged out to sign in again with your new password.');
                setTimeout(() => {
                    logout();
                }, 3000);
            } catch (err) {
                 setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            }
        }
    };
    
    const inputClasses = "w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary transition";
    const buttonClasses = "w-full bg-brand-primary text-white py-2 rounded-md hover:bg-brand-secondary transition-colors";

    return (
        <div className="min-h-screen bg-brand-accent flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-6">
                 <div className="text-center">
                    <OdooIcon className="h-10 w-auto text-brand-primary mx-auto" />
                    <h1 className="mt-4 text-3xl font-bold text-brand-text">Set Your New Password</h1>
                    <p className="text-gray-500">Welcome, {user?.name}! For security, please change your temporary password.</p>
                </div>

                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md" role="alert">{error}</div>}
                {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-md" role="alert">{success}</div>}
                
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">New Password</label>
                        <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} className={inputClasses} required />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700">Confirm New Password</label>
                        <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className={inputClasses} required />
                    </div>
                    <button type="submit" className={buttonClasses} disabled={!!success}>Update Password</button>
                </form>
                 <div className="text-center">
                    <button onClick={logout} className="text-sm text-brand-primary hover:underline">
                        Logout
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChangePasswordScreen;
