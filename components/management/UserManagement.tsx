
import React from 'react';

// Note: The main table view for UserManagement is no longer a primary navigation item.
// The main component is kept here for potential future use, but the app now uses
// the Employee Grid dashboard as the primary interface for viewing users.
// The key functionality, AddUserModal, has been moved to its own file for use in the dashboard.

const UserManagement: React.FC = () => {
    return (
        <div>
            <h1 className="text-2xl font-bold">User Management (Legacy)</h1>
            <p>This section is for administrative purposes. User viewing and adding is now primarily handled through the main 'Employees' grid.</p>
        </div>
    )
};

export default UserManagement;
