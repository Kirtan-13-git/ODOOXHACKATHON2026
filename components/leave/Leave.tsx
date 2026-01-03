
import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataProvider';
import { LeaveType, LeaveStatus } from '../../types';
import Card, { CardContent, CardHeader, CardFooter } from '../ui/Card';

const Leave: React.FC = () => {
    const { user } = useContext(DataContext);
    if (!user) return null;

    return (
        <div>
            {user.role === 'Employee' ? <EmployeeLeaveView /> : <AdminLeaveView />}
        </div>
    );
};

const EmployeeLeaveView: React.FC = () => {
    const { user, leaveRequests, addLeaveRequest } = useContext(DataContext);
    const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.PAID);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [remarks, setRemarks] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !startDate || !endDate) return;
        addLeaveRequest({
            id: '',
            userId: user.id,
            leaveType,
            startDate,
            endDate,
            remarks,
            status: LeaveStatus.PENDING,
        });
        setStartDate('');
        setEndDate('');
        setRemarks('');
    };
    
    const userLeaveRequests = user ? leaveRequests.filter(lr => lr.userId === user.id) : [];

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
                <Card>
                    <form onSubmit={handleSubmit}>
                        <CardHeader><h2 className="text-xl font-semibold">Apply for Leave</h2></CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium">Leave Type</label>
                                <select value={leaveType} onChange={e => setLeaveType(e.target.value as LeaveType)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brand-primary focus:ring-brand-primary sm:text-sm">
                                    {Object.values(LeaveType).map(lt => <option key={lt} value={lt}>{lt}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Start Date</label>
                                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brand-primary focus:ring-brand-primary sm:text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">End Date</label>
                                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brand-primary focus:ring-brand-primary sm:text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Remarks</label>
                                <textarea value={remarks} onChange={e => setRemarks(e.target.value)} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-brand-primary focus:ring-brand-primary sm:text-sm"></textarea>
                            </div>
                        </CardContent>
                        <CardFooter>
                             <button type="submit" className="w-full bg-brand-primary text-white py-2 px-4 rounded-md hover:bg-brand-secondary">Submit Request</button>
                        </CardFooter>
                    </form>
                </Card>
            </div>
            <div className="lg:col-span-2">
                <Card>
                    <CardHeader><h2 className="text-xl font-semibold">My Leave History</h2></CardHeader>
                    <CardContent>
                        <LeaveRequestList requests={userLeaveRequests} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

const AdminLeaveView: React.FC = () => {
    const { leaveRequests, updateLeaveRequest, users } = useContext(DataContext);
    const [adminComments, setAdminComments] = useState<{ [key: string]: string }>({});

    const handleUpdate = (id: string, status: LeaveStatus) => {
        updateLeaveRequest(id, status, adminComments[id]);
    };

    const handleCommentChange = (id: string, comment: string) => {
        setAdminComments(prev => ({ ...prev, [id]: comment }));
    };

    const pendingRequests = leaveRequests.filter(r => r.status === LeaveStatus.PENDING);
    const historyRequests = leaveRequests.filter(r => r.status !== LeaveStatus.PENDING);
    
    return (
        <div className="space-y-6">
            <Card>
                <CardHeader><h2 className="text-xl font-semibold">Pending Leave Requests</h2></CardHeader>
                <CardContent>
                    {pendingRequests.length > 0 ? (
                        <div className="space-y-4">
                        {pendingRequests.map(req => {
                            const user = users.find(u => u.id === req.userId);
                            return (
                                <div key={req.id} className="p-4 border rounded-lg">
                                    <p><strong>{user?.name}</strong> requests <strong>{req.leaveType}</strong> leave</p>
                                    <p>From: {req.startDate} To: {req.endDate}</p>
                                    <p>Remarks: {req.remarks}</p>
                                    <textarea
                                        placeholder="Add comments..."
                                        value={adminComments[req.id] || ''}
                                        onChange={(e) => handleCommentChange(req.id, e.target.value)}
                                        className="mt-2 w-full rounded-md border-gray-300 shadow-sm sm:text-sm"
                                    />
                                    <div className="mt-2 space-x-2">
                                        <button onClick={() => handleUpdate(req.id, LeaveStatus.APPROVED)} className="px-3 py-1 bg-green-500 text-white rounded-md">Approve</button>
                                        <button onClick={() => handleUpdate(req.id, LeaveStatus.REJECTED)} className="px-3 py-1 bg-red-500 text-white rounded-md">Reject</button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    ) : <p>No pending requests.</p>}
                </CardContent>
            </Card>
            <Card>
                <CardHeader><h2 className="text-xl font-semibold">Leave History</h2></CardHeader>
                <CardContent>
                    <LeaveRequestList requests={historyRequests} showUserName={true} />
                </CardContent>
            </Card>
        </div>
    );
};

const LeaveRequestList: React.FC<{ requests: any[], showUserName?: boolean }> = ({ requests, showUserName }) => {
    const { users } = useContext(DataContext);
    
    const statusColor = (status: LeaveStatus) => {
        switch (status) {
            case LeaveStatus.PENDING: return 'bg-yellow-100 text-yellow-800';
            case LeaveStatus.APPROVED: return 'bg-green-100 text-green-800';
            case LeaveStatus.REJECTED: return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };
    
    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                    <tr>
                        {showUserName && <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Employee</th>}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dates</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                    {requests.map(req => {
                        const user = users.find(u => u.id === req.userId);
                        return (
                        <tr key={req.id}>
                            {showUserName && <td className="px-6 py-4 whitespace-nowrap">{user?.name}</td>}
                            <td className="px-6 py-4 whitespace-nowrap">{req.leaveType}</td>
                            <td className="px-6 py-4 whitespace-nowrap">{req.startDate} to {req.endDate}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColor(req.status)}`}>{req.status}</span>
                            </td>
                        </tr>
                    )})}
                </tbody>
            </table>
        </div>
    );
};

export default Leave;
