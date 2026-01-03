
import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataProvider';
import { OdooIcon } from '../Icons';

const AuthScreen: React.FC = () => {
    const { login } = useContext(DataContext);
    const [error, setError] = useState<string | null>(null);

    // Login State
    const [identifier, setIdentifier] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        try {
            login(identifier, loginPassword);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        }
    };

    const inputClasses = "w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary transition";
    const buttonClasses = "w-full bg-brand-primary text-white py-2 rounded-md hover:bg-brand-secondary transition-colors";

    return (
        <div className="min-h-screen bg-brand-accent flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 space-y-6">
                <div className="text-center">
                    <OdooIcon className="h-10 w-auto text-brand-primary mx-auto" />
                    <h1 className="mt-4 text-3xl font-bold text-brand-text">Dayflow HRMS</h1>
                    <p className="text-gray-500">Every workday, perfectly aligned.</p>
                </div>

                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md" role="alert">{error}</div>}

                <form onSubmit={handleLogin} className="space-y-4">
                    <h2 className="text-xl font-semibold text-center">Sign In</h2>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Login ID / Email</label>
                        <input type="text" value={identifier} onChange={e => setIdentifier(e.target.value)} className={inputClasses} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input type="password" value={loginPassword} onChange={e => setLoginPassword(e.target.value)} className={inputClasses} required />
                    </div>
                    <button type="submit" className={buttonClasses}>Sign In</button>
                </form>

            </div>
        </div>
    );
};

export default AuthScreen;
