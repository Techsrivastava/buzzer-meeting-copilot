import React, { useState, useEffect } from 'react';
import { Announcement } from '../App';

export type UserRole = 'User' | 'Admin';
export type UserStatus = 'Active' | 'Inactive';

export interface User {
    id: number;
    name: string;
    username: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    password: string;
}

interface EditUserModalProps {
    user: User;
    onUpdateUser: (user: User) => void;
    onClose: () => void;
}

const EditUserModal: React.FC<EditUserModalProps> = ({ user, onUpdateUser, onClose }) => {
    // Initialize password as empty string in the form for security
    const [formData, setFormData] = useState<User>({...user, password: ''});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // If the password form field is empty, keep the original password.
        // Otherwise, use the new password from the form.
        const finalUserData = {
            ...formData,
            password: formData.password ? formData.password : user.password,
        };
        onUpdateUser(finalUserData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-lg">
                <h2 className="text-xl font-bold text-buzzer-text mb-6">Edit User: {user.name}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="edit-name" className="block text-sm font-medium text-buzzer-subtext">Full Name</label>
                            <input type="text" id="edit-name" name="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                        </div>
                         <div>
                            <label htmlFor="edit-username" className="block text-sm font-medium text-buzzer-subtext">Username</label>
                            <input type="text" id="edit-username" name="username" value={formData.username} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                        </div>
                        <div className="md:col-span-2">
                            <label htmlFor="edit-email" className="block text-sm font-medium text-buzzer-subtext">Email Address</label>
                            <input type="email" id="edit-email" name="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                        </div>
                        <div>
                            <label htmlFor="edit-role" className="block text-sm font-medium text-buzzer-subtext">Role</label>
                            <select id="edit-role" name="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange sm:text-sm rounded-md">
                                <option>User</option>
                                <option>Admin</option>
                            </select>
                        </div>
                         <div>
                            <label htmlFor="edit-status" className="block text-sm font-medium text-buzzer-subtext">Status</label>
                            <select id="edit-status" name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange sm:text-sm rounded-md">
                                <option>Active</option>
                                <option>Inactive</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label htmlFor="edit-password" className="block text-sm font-medium text-buzzer-subtext">New Password</label>
                            <input type="password" id="edit-password" name="password" value={formData.password} onChange={handleChange} placeholder="Leave blank to keep current password" className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                        </div>
                    </div>
                    <div className="flex justify-end gap-4 mt-6">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-buzzer-subtext font-semibold px-5 py-2 rounded-lg hover:bg-gray-300 transition-colors">
                            Cancel
                        </button>
                        <button type="submit" className="bg-buzzer-orange text-white font-semibold px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm">
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


interface AddUserFormProps {
    onCreateUser: (user: Omit<User, 'id' | 'status'>) => void;
}

const AddUserForm: React.FC<AddUserFormProps> = ({ onCreateUser }) => {
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>('User');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !username || !email || !password) {
            setError('All fields are required.');
            return;
        }
        setError('');
        onCreateUser({ name, username, email, role, password });
        setName('');
        setUsername('');
        setEmail('');
        setPassword('');
        setRole('User');
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
            <h2 className="text-xl font-bold text-buzzer-text mb-4">Create New User</h2>
            <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-buzzer-subtext">Full Name</label>
                        <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                    </div>
                     <div>
                        <label htmlFor="username" className="block text-sm font-medium text-buzzer-subtext">Username</label>
                        <input type="text" id="username" value={username} onChange={(e) => setUsername(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-buzzer-subtext">Email Address</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-buzzer-subtext">Password</label>
                        <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                    </div>
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-buzzer-subtext">Role</label>
                        <select id="role" value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange sm:text-sm rounded-md">
                            <option>User</option>
                            <option>Admin</option>
                        </select>
                    </div>
                </div>
                {error && <p className="text-red-500 text-sm mt-3">{error}</p>}
                <div className="text-right mt-4">
                    <button type="submit" className="bg-buzzer-orange text-white font-semibold px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm">
                        Add User
                    </button>
                </div>
            </form>
        </div>
    );
};


interface UserTableProps {
    users: User[];
    onDeleteUser: (id: number) => void;
    onEditUser: (user: User) => void;
}

const UserTable: React.FC<UserTableProps> = ({ users, onDeleteUser, onEditUser }) => {
    return (
        <div className="bg-white shadow-lg rounded-xl overflow-x-auto">
            <h2 className="text-xl font-bold text-buzzer-text p-6">User Management</h2>
            <table className="min-w-full leading-normal">
                <thead>
                    <tr className="border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-buzzer-subtext uppercase tracking-wider">
                        <th className="px-5 py-3">User</th>
                        <th className="px-5 py-3">Role</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id} className="border-b border-gray-200 hover:bg-gray-50">
                            <td className="px-5 py-5 text-sm">
                                <p className="text-buzzer-text font-semibold whitespace-no-wrap">{user.name} <span className="text-gray-500 font-normal">(@{user.username})</span></p>
                                <p className="text-gray-500 whitespace-no-wrap">{user.email}</p>
                            </td>
                            <td className="px-5 py-5 text-sm">
                                <p className="text-buzzer-subtext whitespace-no-wrap">{user.role}</p>
                            </td>
                            <td className="px-5 py-5 text-sm">
                                <span className={`relative inline-block px-3 py-1 font-semibold leading-tight ${user.status === 'Active' ? 'text-green-900' : 'text-red-900'}`}>
                                    <span aria-hidden className={`absolute inset-0 ${user.status === 'Active' ? 'bg-green-200' : 'bg-red-200'} opacity-50 rounded-full`}></span>
                                    <span className="relative">{user.status}</span>
                                </span>
                            </td>
                            <td className="px-5 py-5 text-sm">
                                <button onClick={() => onEditUser(user)} className="text-indigo-600 hover:text-indigo-900 font-semibold">Edit</button>
                                <button onClick={() => onDeleteUser(user.id)} className="text-red-600 hover:text-red-900 ml-4 font-semibold">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

// --- NEW ANNOUNCEMENT COMPONENTS ---

interface AnnouncementFormModalProps {
    announcement?: Announcement | null;
    onSave: (announcement: Omit<Announcement, 'id'> | Announcement) => void;
    onClose: () => void;
}

const AnnouncementFormModal: React.FC<AnnouncementFormModalProps> = ({ announcement, onSave, onClose }) => {
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState<'Active' | 'Inactive' | 'Scheduled'>('Scheduled');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        if (announcement) {
            setMessage(announcement.message);
            setStatus(announcement.status);
            setStartDate(announcement.startDate || '');
            setEndDate(announcement.endDate || '');
        } else {
            // Set default start date to today for new announcements
            setStartDate(new Date().toISOString().split('T')[0]);
        }
    }, [announcement]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            message,
            status,
            startDate,
            endDate,
        };
        if (announcement) {
            onSave({ ...announcement, ...payload });
        } else {
            onSave(payload);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-2xl">
                <h2 className="text-xl font-bold text-buzzer-text mb-6">{announcement ? 'Edit' : 'Create'} Announcement</h2>
                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="announcement-message" className="block text-sm font-medium text-buzzer-subtext">Message</label>
                            <textarea id="announcement-message" rows={4} value={message} onChange={e => setMessage(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="announcement-status" className="block text-sm font-medium text-buzzer-subtext">Status</label>
                                <select id="announcement-status" value={status} onChange={e => setStatus(e.target.value as any)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange sm:text-sm rounded-md">
                                    <option>Active</option>
                                    <option>Inactive</option>
                                    <option>Scheduled</option>
                                </select>
                            </div>
                             <div>
                                <label htmlFor="announcement-start" className="block text-sm font-medium text-buzzer-subtext">Start Date</label>
                                <input type="date" id="announcement-start" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                            </div>
                             <div>
                                <label htmlFor="announcement-end" className="block text-sm font-medium text-buzzer-subtext">End Date</label>
                                <input type="date" id="announcement-end" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-buzzer-orange focus:border-buzzer-orange" />
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end gap-4 mt-8">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-buzzer-subtext font-semibold px-5 py-2 rounded-lg hover:bg-gray-300 transition-colors">Cancel</button>
                        <button type="submit" className="bg-buzzer-orange text-white font-semibold px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm">Save Announcement</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

interface AnnouncementDashboardSectionProps {
    announcements: Announcement[];
    onCreate: (announcement: Omit<Announcement, 'id'>) => void;
    onUpdate: (announcement: Announcement) => void;
    onDelete: (id: number) => void;
}

const AnnouncementDashboardSection: React.FC<AnnouncementDashboardSectionProps> = ({ announcements, onCreate, onUpdate, onDelete }) => {
    const [modalState, setModalState] = useState<{ isOpen: boolean, announcement?: Announcement | null }>({ isOpen: false, announcement: null });
    
    const openCreateModal = () => setModalState({ isOpen: true, announcement: null });
    const openEditModal = (announcement: Announcement) => setModalState({ isOpen: true, announcement });
    const closeModal = () => setModalState({ isOpen: false });
    
    const handleSave = (announcementData: Omit<Announcement, 'id'> | Announcement) => {
        if ('id' in announcementData) {
            onUpdate(announcementData);
        } else {
            onCreate(announcementData);
        }
        closeModal();
    };

    const StatusBadge = ({ status }: { status: Announcement['status'] }) => {
        const colors = {
            Active: 'bg-green-100 text-green-800',
            Inactive: 'bg-gray-100 text-gray-800',
            Scheduled: 'bg-blue-100 text-blue-800',
        };
        return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colors[status]}`}>{status}</span>;
    };
    
    return (
        <div className="bg-white p-6 rounded-xl shadow-lg mb-8">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-buzzer-text">Announcement Management</h2>
                <button onClick={openCreateModal} className="bg-buzzer-orange text-white font-semibold px-5 py-2 rounded-lg hover:bg-orange-600 transition-colors shadow-sm">
                    + Create New
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="min-w-full leading-normal">
                    <thead>
                        <tr className="border-b-2 border-gray-200 bg-gray-50 text-left text-xs font-semibold text-buzzer-subtext uppercase tracking-wider">
                            <th className="px-5 py-3">Message</th>
                            <th className="px-5 py-3">Status</th>
                            <th className="px-5 py-3">Active Period</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {announcements.length > 0 ? announcements.map(ann => (
                            <tr key={ann.id}>
                                <td className="px-5 py-4 text-sm text-buzzer-subtext max-w-md truncate" title={ann.message}>{ann.message}</td>
                                <td className="px-5 py-4 text-sm"><StatusBadge status={ann.status} /></td>
                                <td className="px-5 py-4 text-sm text-buzzer-subtext">{ann.startDate || 'N/A'} to {ann.endDate || 'N/A'}</td>
                                <td className="px-5 py-4 text-sm text-right">
                                    <button onClick={() => openEditModal(ann)} className="text-indigo-600 hover:text-indigo-900 font-semibold">Edit</button>
                                    <button onClick={() => onDelete(ann.id)} className="text-red-600 hover:text-red-900 ml-4 font-semibold">Delete</button>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={4} className="text-center py-10 text-buzzer-subtext">No announcements found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {modalState.isOpen && (
                <AnnouncementFormModal 
                    announcement={modalState.announcement}
                    onSave={handleSave}
                    onClose={closeModal}
                />
            )}
        </div>
    );
};

interface AdminDashboardProps {
    announcements: Announcement[];
    onCreateAnnouncement: (announcement: Omit<Announcement, 'id'>) => void;
    onUpdateAnnouncement: (announcement: Announcement) => void;
    onDeleteAnnouncement: (id: number) => void;
    users: User[];
    onCreateUser: (user: Omit<User, 'id' | 'status'>) => void;
    onUpdateUser: (user: User) => void;
    onDeleteUser: (id: number) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
    announcements, 
    onCreateAnnouncement,
    onUpdateAnnouncement,
    onDeleteAnnouncement,
    users,
    onCreateUser,
    onUpdateUser,
    onDeleteUser
}) => {
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const handleEditClick = (user: User) => {
        setEditingUser(user);
    };

    const handleUpdateUserWithModalClose = (updatedUser: User) => {
        onUpdateUser(updatedUser);
        setEditingUser(null);
    };

    const handleCancelEdit = () => {
        setEditingUser(null);
    };

    return (
        <main className="container mx-auto px-6 py-12">
            <h1 className="text-3xl font-bold text-buzzer-text mb-8">Admin Dashboard</h1>
            
            <AnnouncementDashboardSection 
                announcements={announcements}
                onCreate={onCreateAnnouncement}
                onUpdate={onUpdateAnnouncement}
                onDelete={onDeleteAnnouncement}
            />

            <AddUserForm onCreateUser={onCreateUser} />
            <UserTable users={users} onDeleteUser={onDeleteUser} onEditUser={handleEditClick} />
            
            {editingUser && (
                <EditUserModal
                    user={editingUser}
                    onUpdateUser={handleUpdateUserWithModalClose}
                    onClose={handleCancelEdit}
                />
            )}
        </main>
    );
};

export default AdminDashboard;