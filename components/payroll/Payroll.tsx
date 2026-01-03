
import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../../context/DataProvider';
import type { Salary } from '../../types';
import Card, { CardContent, CardHeader, CardFooter } from '../ui/Card';

const Payroll: React.FC = () => {
    const { user, users, salaries, updateSalary } = useContext(DataContext);
    const [selectedUserId, setSelectedUserId] = useState<string>(user?.id || '');
    const [isEditing, setIsEditing] = useState(false);

    const selectedSalary = salaries.find(s => s.userId === selectedUserId);
    const [formData, setFormData] = useState<Salary | undefined>(selectedSalary);

    useEffect(() => {
        const newSelectedSalary = salaries.find(s => s.userId === selectedUserId);
        setFormData(newSelectedSalary);
        setIsEditing(false);
    }, [selectedUserId, salaries]);
    
    if (!user) return null;

    const handleSelectUser = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedUserId(e.target.value);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (formData) {
            setFormData({ ...formData, [e.target.name]: Number(e.target.value) });
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData) {
            updateSalary(formData);
            setIsEditing(false);
        }
    };
    
    const grossSalary = selectedSalary ? 
        selectedSalary.baseSalary + 
        selectedSalary.houseRentAllowance +
        selectedSalary.standardAllowance +
        selectedSalary.performanceBonus +
        selectedSalary.leaveTravelAllowance +
        selectedSalary.fixedAllowance
        : 0;
    const totalDeductions = selectedSalary ? selectedSalary.employeePF + selectedSalary.professionalTax : 0;
    const netSalary = grossSalary - totalDeductions;

    return (
        <div>
            {user.role === 'Admin' && (
                 <div className="mb-6">
                     <label htmlFor="user-select" className="block text-sm font-medium text-gray-700 mb-2">Select Employee</label>
                    <select id="user-select" value={selectedUserId} onChange={handleSelectUser} className="block w-full max-w-xs pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm rounded-md">
                        {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                </div>
            )}
            <Card>
                <form onSubmit={handleSubmit}>
                    <CardHeader>
                        <h2 className="text-2xl font-bold text-brand-text">Salary Structure</h2>
                        <p className="text-gray-500">{isEditing ? 'Editing salary components.' : (user.role === 'Admin' ? 'Click "Update Salary" to edit.' : 'Read-only view.')}</p>
                    </CardHeader>
                    {selectedSalary && formData ? (
                        <>
                            <CardContent className="space-y-6">
                                <div>
                                    <h3 className="text-lg font-semibold text-brand-text mb-2">Salary Components</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <SalaryField label="Base Salary" name="baseSalary" value={formData.baseSalary} isEditing={isEditing} onChange={handleChange} />
                                        <SalaryField label="House Rent Allowance" name="houseRentAllowance" value={formData.houseRentAllowance} isEditing={isEditing} onChange={handleChange} />
                                        <SalaryField label="Standard Allowance" name="standardAllowance" value={formData.standardAllowance} isEditing={isEditing} onChange={handleChange} />
                                        <SalaryField label="Performance Bonus" name="performanceBonus" value={formData.performanceBonus} isEditing={isEditing} onChange={handleChange} />
                                        <SalaryField label="Leave Travel Allowance" name="leaveTravelAllowance" value={formData.leaveTravelAllowance} isEditing={isEditing} onChange={handleChange} />
                                        <SalaryField label="Fixed Allowance" name="fixedAllowance" value={formData.fixedAllowance} isEditing={isEditing} onChange={handleChange} />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-brand-text mb-2">Deductions & Contributions</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                        <SalaryField label="Employee PF" name="employeePF" value={formData.employeePF} isEditing={isEditing} onChange={handleChange} />
                                        <SalaryField label="Employer PF" name="employerPF" value={formData.employerPF} isEditing={isEditing} onChange={handleChange} />
                                        <SalaryField label="Professional Tax" name="professionalTax" value={formData.professionalTax} isEditing={isEditing} onChange={handleChange} />
                                    </div>
                                </div>
                                <hr/>
                                <div className="text-right space-y-2">
                                    <p className="text-lg">Gross Salary: <span className="font-semibold">₹{grossSalary.toFixed(2)}</span></p>
                                    <p className="text-lg">Total Deductions: <span className="font-semibold text-red-500">-₹{totalDeductions.toFixed(2)}</span></p>
                                    <p className="text-2xl font-bold">Net Salary: <span className="text-brand-primary">₹{netSalary.toFixed(2)}</span></p>
                                </div>
                            </CardContent>
                             {user.role === 'Admin' && (
                                <CardFooter className="text-right">
                                    {isEditing ? (
                                        <>
                                            <button type="button" onClick={() => setIsEditing(false)} className="mr-2 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                                            <button type="submit" className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary">Save Salary</button>
                                        </>
                                    ) : (
                                        <button type="button" onClick={() => setIsEditing(true)} className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary">Update Salary</button>
                                    )}
                                </CardFooter>
                            )}
                        </>
                    ) : (
                        <CardContent>
                            <p>No salary information available for this user.</p>
                        </CardContent>
                    )}
                </form>
            </Card>
        </div>
    );
};

interface SalaryFieldProps {
    label: string;
    name: keyof Salary;
    value: number;
    isEditing: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const SalaryField: React.FC<SalaryFieldProps> = ({ label, name, value, isEditing, onChange }) => {
    return (
        <div className="bg-gray-50 p-4 rounded-lg">
            <label className="block text-sm font-medium text-gray-500">{label}</label>
            {isEditing ? (
                <input
                    type="number"
                    name={name}
                    value={value}
                    onChange={onChange}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:ring-brand-primary focus:border-brand-primary"
                    step="0.01"
                />
            ) : (
                <p className="text-xl font-semibold text-brand-text">
                   ₹{value.toFixed(2)}
                </p>
            )}
        </div>
    );
};


export default Payroll;