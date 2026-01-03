
import React, { useState, useContext } from 'react';
import { DataContext } from '../../context/DataProvider';
import Card, { CardContent, CardHeader } from '../ui/Card';

type DataTab = 'Users' | 'Salaries' | 'Attendance' | 'Leave Requests';
const TABS: DataTab[] = ['Users', 'Salaries', 'Attendance', 'Leave Requests'];

const DatabaseViewer: React.FC = () => {
    const { users, salaries, attendanceRecords, leaveRequests } = useContext(DataContext);
    const [activeTab, setActiveTab] = useState<DataTab>('Users');

    const getDataForTab = (tab: DataTab) => {
        switch (tab) {
            case 'Users':
                return users;
            case 'Salaries':
                return salaries;
            case 'Attendance':
                return attendanceRecords;
            case 'Leave Requests':
                return leaveRequests;
            default:
                return [];
        }
    };

    return (
        <Card>
            <CardHeader>
                <h1 className="text-2xl font-bold text-brand-text">Data Viewer</h1>
                <p className="text-gray-500 mt-1">
                    This is a read-only view of the application's live data stored in your browser's localStorage.
                </p>
            </CardHeader>
            <div className="border-b border-gray-200 px-6">
                <nav className="-mb-px flex space-x-8">
                    {TABS.map(tab => (
                         <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === tab
                                ? 'border-brand-primary text-brand-primary' 
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>
            <CardContent>
                <JsonViewer data={getDataForTab(activeTab)} />
            </CardContent>
        </Card>
    );
};


const JsonViewer: React.FC<{ data: any }> = ({ data }) => {
    const [copied, setCopied] = useState(false);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(JSON.stringify(data, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="relative">
            <button 
                onClick={copyToClipboard}
                className="absolute top-2 right-2 px-3 py-1 bg-gray-600 text-white text-xs font-semibold rounded-md hover:bg-gray-700 transition-colors"
            >
                {copied ? 'Copied!' : 'Copy'}
            </button>
            <pre className="bg-gray-100 p-4 rounded-lg text-sm overflow-x-auto max-h-[60vh]">
                <code>
                    {JSON.stringify(data, null, 2)}
                </code>
            </pre>
        </div>
    );
};

export default DatabaseViewer;
