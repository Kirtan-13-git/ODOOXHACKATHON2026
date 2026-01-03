
import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../../context/DataProvider';
import type { User, Salary } from '../../types';
import Card, { CardContent, CardFooter } from '../ui/Card';
import { PencilIcon } from '../Icons';

type ProfileTab = 'resume' | 'private' | 'salary' | 'security';

const Profile: React.FC = () => {
    const { user, users, salaries, updateUser, viewingUserId } = useContext(DataContext);
    const [isEditing, setIsEditing] = useState(false);
    const [activeTab, setActiveTab] = useState<ProfileTab>('private');
    
    const targetUserId = viewingUserId || user?.id;
    const currentUser = users.find(u => u.id === targetUserId);

    const [formData, setFormData] = useState<User | null>(currentUser || null);
    
    useEffect(() => {
        const newCurrentUser = users.find(u => u.id === targetUserId);
        setFormData(newCurrentUser || null);
        setIsEditing(false);
        setActiveTab('private');
    }, [targetUserId, users]);

    if (!user || !currentUser) return null;

    const manager = users.find(u => u.id === currentUser?.managerId);
    const canAdminEdit = user.role === 'Admin';
    const isOwnProfile = user.id === currentUser.id;
    const canViewSensitiveInfo = user.role === 'Admin' || isOwnProfile;
    
    const handleEditToggle = () => {
        if (!isEditing) {
            setFormData(currentUser || null);
        }
        setIsEditing(!isEditing);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        if (formData) {
            setFormData({ ...formData, [e.target.name]: e.target.value });
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData) {
            updateUser(formData);
            setIsEditing(false);
        }
    };

    const renderTabContent = () => {
        switch(activeTab) {
            case 'resume':
                return <ResumeTab user={formData} isEditing={isEditing} onChange={handleChange} />;
            case 'private':
                return <PrivateInfoTab user={formData} isEditing={isEditing} onChange={handleChange} />;
            case 'salary':
                 const salary = salaries.find(s => s.userId === currentUser.id);
                return <SalaryInfoTab salary={salary} />;
            case 'security':
                return isOwnProfile ? <SecurityInfoTab user={formData} isEditing={isEditing} onChange={handleChange} /> : null;
            default:
                return null;
        }
    }
    
    if (!formData) return <p className="text-center">User not found.</p>

    return (
        <div>
            <form onSubmit={handleSubmit}>
            <Card>
                <div className="p-6">
                    <h1 className="text-2xl font-bold text-brand-text mb-4">My Profile</h1>
                    <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
                         <div className="relative group">
                            <img className="h-24 w-24 rounded-full" src={currentUser.profilePicture} alt="Profile" />
                            {isOwnProfile && isEditing && (
                                <button type="button" className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                    <PencilIcon className="w-6 h-6"/>
                                </button>
                            )}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4 flex-1">
                            <InfoDisplay label="My Name" value={currentUser.name} large />
                            <InfoDisplay label="Company" value={currentUser.company} />
                            <InfoDisplay label="Job Position" value={currentUser.jobTitle} />
                            <InfoDisplay label="Department" value={currentUser.department} />
                             <InfoDisplay label="Email" value={currentUser.email} />
                             <InfoDisplay label="Manager" value={manager?.name || 'N/A'} />
                            <InfoDisplay label="Mobile" value={currentUser.phone} />
                            <InfoDisplay label="Location" value={currentUser.location} />
                        </div>
                    </div>
                </div>
                
                {canViewSensitiveInfo && (
                    <>
                        <div className="border-b border-gray-200 px-6">
                            <nav className="-mb-px flex space-x-8">
                                <TabButton name="Resume" tab="resume" activeTab={activeTab} setActiveTab={setActiveTab} />
                                <TabButton name="Private Info" tab="private" activeTab={activeTab} setActiveTab={setActiveTab} />
                                <TabButton name="Salary Info" tab="salary" activeTab={activeTab} setActiveTab={setActiveTab} />
                                {isOwnProfile && <TabButton name="Security" tab="security" activeTab={activeTab} setActiveTab={setActiveTab} />}
                            </nav>
                        </div>
                        
                        <CardContent>
                            {renderTabContent()}
                        </CardContent>

                        {(isOwnProfile || canAdminEdit) && (
                            <CardFooter className="text-right">
                                {isEditing ? (
                                    <>
                                        <button type="button" onClick={handleEditToggle} className="mr-2 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                                        <button type="submit" className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary">Save Changes</button>
                                    </>
                                ) : (
                                    <button type="button" onClick={handleEditToggle} className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-primary hover:bg-brand-secondary">Edit Profile</button>
                                )}
                            </CardFooter>
                        )}
                    </>
                )}
            </Card>
            </form>
        </div>
    );
};

// --- Sub-components & Tabs ---

const TabButton: React.FC<{ name: string, tab: ProfileTab, activeTab: ProfileTab, setActiveTab: (tab: ProfileTab) => void}> = ({ name, tab, activeTab, setActiveTab }) => (
    <button
        type="button"
        onClick={() => setActiveTab(tab)}
        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
            activeTab === tab 
            ? 'border-brand-primary text-brand-primary' 
            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
        }`}
    >
        {name}
    </button>
);

const InfoDisplay: React.FC<{ label: string; value: string | undefined; large?: boolean }> = ({ label, value, large }) => (
    <div>
        <label className={`block text-xs font-medium text-gray-500 ${large ? 'sr-only' : ''}`}>{label}</label>
        <p className={`${large ? 'text-2xl font-bold text-brand-text' : 'text-md text-brand-text'}`}>{value || 'N/A'}</p>
    </div>
);

const InfoField: React.FC<{ label: string; name: keyof User; value: string | undefined; isEditing: boolean; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void; type?: string; options?: string[] }> = 
({ label, name, value, isEditing, onChange, type = 'text', options }) => (
    <div>
        <label className="block text-sm font-medium text-gray-500">{label}</label>
        {isEditing ? (
             type === 'select' && options ? (
                <select name={name} value={value || ''} onChange={onChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm">
                    <option value="">Select...</option>
                    {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
             ) : (
                <input
                    type={type}
                    name={name}
                    value={value || ''}
                    onChange={onChange}
                    className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm"
                />
            )
        ) : (
            <p className="mt-1 text-md text-brand-text h-9 flex items-center">{value || 'N/A'}</p>
        )}
    </div>
);

const PrivateInfoTab: React.FC<{ user: User | null, isEditing: boolean, onChange: any }> = ({ user, isEditing, onChange }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <InfoField label="Date of Birth" name="dateOfBirth" value={user?.dateOfBirth} isEditing={isEditing} onChange={onChange} type="date" />
        <InfoField label="Residing Address" name="address" value={user?.address} isEditing={isEditing} onChange={onChange} />
        <InfoField label="Nationality" name="nationality" value={user?.nationality} isEditing={isEditing} onChange={onChange} />
        <InfoField label="Personal Email" name="personalEmail" value={user?.personalEmail} isEditing={isEditing} onChange={onChange} type="email" />
        <InfoField label="Gender" name="gender" value={user?.gender} isEditing={isEditing} onChange={onChange} type="select" options={['Male', 'Female', 'Other']} />
        <InfoField label="Marital Status" name="maritalStatus" value={user?.maritalStatus} isEditing={isEditing} onChange={onChange} type="select" options={['Single', 'Married', 'Other']} />
        <InfoField label="Date of Joining" name="dateOfJoining" value={user?.dateOfJoining} isEditing={isEditing} onChange={onChange} type="date"/>
    </div>
);

const SecurityInfoTab: React.FC<{ user: User | null, isEditing: boolean, onChange: any }> = ({ user, isEditing, onChange }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         <InfoField label="Bank Name" name="bankName" value={user?.bankName} isEditing={isEditing} onChange={onChange} />
         <InfoField label="Account Number" name="accountNumber" value={user?.accountNumber} isEditing={isEditing} onChange={onChange} />
         <InfoField label="IFSC Code" name="ifscCode" value={user?.ifscCode} isEditing={isEditing} onChange={onChange} />
         <InfoField label="PAN No" name="panNumber" value={user?.panNumber} isEditing={isEditing} onChange={onChange} />
         <InfoField label="UAN NO" name="uanNumber" value={user?.uanNumber} isEditing={isEditing} onChange={onChange} />
         <InfoField label="Emp Code" name="employeeId" value={user?.employeeId} isEditing={false} onChange={onChange} />
    </div>
);

const SalaryInfoTab: React.FC<{ salary: Salary | undefined }> = ({ salary }) => {
    if (!salary) {
        return <p className="text-gray-500">Salary information is not available.</p>;
    }

    const { baseSalary } = salary;
    const calculatePercentage = (amount: number) => {
        return baseSalary > 0 ? ((amount / baseSalary) * 100).toFixed(2) : '0.00';
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-8">
            {/* Left Column */}
            <div>
                <h3 className="text-xl font-semibold text-brand-text mb-4">Salary Components</h3>
                <div className="space-y-6">
                    <SalaryComponentRow label="Basic Salary" description="Define Basic salary from company cost compute it based on monthly wages" amount={salary.baseSalary} percentage={calculatePercentage(salary.baseSalary)} />
                    <SalaryComponentRow label="House Rent Allowance" description="HRA provided to employees 50% of the basic salary" amount={salary.houseRentAllowance} percentage={calculatePercentage(salary.houseRentAllowance)} />
                    <SalaryComponentRow label="Standard Allowance" description="A standard allowance is a predetermined, fixed amount provided to employee as part of their salary" amount={salary.standardAllowance} percentage={calculatePercentage(salary.standardAllowance)} />
                    <SalaryComponentRow label="Performance Bonus" description="Variable amount paid during payroll. The value defined by the company and calculated as a % of the basic salary" amount={salary.performanceBonus} percentage={calculatePercentage(salary.performanceBonus)} />
                    <SalaryComponentRow label="Leave Travel Allowance" description="LTA is paid by the company to employees to cover their travel expenses. and calculated as a % of the basic salary" amount={salary.leaveTravelAllowance} percentage={calculatePercentage(salary.leaveTravelAllowance)} />
                    <SalaryComponentRow label="Fixed Allowance" description="Fixed allowance portion of wages is determined after calculating all salary components" amount={salary.fixedAllowance} percentage={calculatePercentage(salary.fixedAllowance)} />
                </div>
            </div>

            {/* Right Column */}
            <div>
                <h3 className="text-xl font-semibold text-brand-text mb-4">Provident Fund (PF) Contribution</h3>
                <div className="space-y-6">
                    <SalaryComponentRow label="Employee" description="PF is calculated based on the basic salary" amount={salary.employeePF} percentage={calculatePercentage(salary.employeePF)} />
                    <SalaryComponentRow label="Employer's" description="PF is calculated based on the basic salary" amount={salary.employerPF} percentage={calculatePercentage(salary.employerPF)} />
                </div>

                <hr className="my-6" />

                <h3 className="text-xl font-semibold text-brand-text mb-4">Tax Deductions</h3>
                <div className="space-y-6">
                     <SalaryComponentRow label="Professional Tax" description="Professional Tax deducted from the Gross salary" amount={salary.professionalTax} />
                </div>
            </div>
        </div>
    );
};

const SalaryComponentRow: React.FC<{ label: string, description: string, amount: number, percentage?: string }> = ({ label, description, amount, percentage }) => (
    <div>
        <div className="flex justify-between items-baseline">
            <h4 className="font-medium text-brand-text">{label}</h4>
            <div className="text-right">
                <p className="font-semibold text-brand-text">{`₹ ${amount.toFixed(2)} / month`}</p>
                {percentage && <p className="text-sm text-gray-500">{`${percentage} %`}</p>}
            </div>
        </div>
        <p className="text-sm text-gray-500 mt-1">{description}</p>
    </div>
);


const ResumeTab: React.FC<{ user: User | null, isEditing: boolean, onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void }> = ({ user, isEditing, onChange }) => (
    <div>
        <h3 className="text-lg font-medium text-brand-text mb-2">Resume Summary</h3>
        {isEditing ? (
            <textarea
                name="resume"
                value={user?.resume || ''}
                onChange={onChange}
                rows={10}
                className="mt-1 block w-full p-3 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-brand-primary focus:border-brand-primary sm:text-sm"
                placeholder="Paste or type a summary of your resume here..."
            />
        ) : (
            <p className="text-gray-600 whitespace-pre-wrap">{user?.resume || 'No resume summary provided.'}</p>
        )}
    </div>
);


export default Profile;
