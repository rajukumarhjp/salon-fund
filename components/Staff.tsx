import React, { useState } from 'react';
import { User, UserRole, StaffMember } from '../types';

const StaffForm: React.FC<{
    staffMember: Partial<StaffMember> | null;
    onSave: (staffMember: Partial<StaffMember>) => void;
    onCancel: () => void;
}> = ({ staffMember, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: staffMember?.name || '',
        email: staffMember?.email || '',
        phone: staffMember?.phone || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({...staffMember, ...formData});
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
            <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">Save Member</button>
            </div>
        </form>
    );
};

interface StaffProps {
    staff: StaffMember[];
    setStaff: React.Dispatch<React.SetStateAction<StaffMember[]>>;
    salonId: string;
    currentUser: User;
}

const Staff: React.FC<StaffProps> = ({ staff, setStaff, salonId, currentUser }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<StaffMember | null>(null);

    const handleOpenModal = (staffMember: StaffMember | null = null) => {
        setEditingStaff(staffMember);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingStaff(null);
    };

    const handleSave = (staffData: Partial<StaffMember>) => {
        setStaff(prev => {
            if (editingStaff) {
                return prev.map(s => s.id === editingStaff.id ? { ...s, ...staffData } as StaffMember : s);
            } else {
                const newStaff: StaffMember = { id: Date.now(), salonId, ...staffData } as StaffMember;
                return [newStaff, ...prev];
            }
        });
        handleCloseModal();
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this staff member?')) {
            setStaff(prev => prev.filter(s => s.id !== id));
        }
    };
    
  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Staff Management</h1>
        {currentUser.role === UserRole.Admin && (
            <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                <span>Add Staff Member</span>
            </button>
        )}
       </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Name</th>
                            <th scope="col" className="px-6 py-3">Email</th>
                            <th scope="col" className="px-6 py-3">Phone</th>
                            {currentUser.role === UserRole.Admin && <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>}
                        </tr>
                    </thead>
                    <tbody>
                        {staff.map(s => (
                            <tr key={s.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{s.name}</td>
                                <td className="px-6 py-4">{s.email}</td>
                                <td className="px-6 py-4">{s.phone}</td>
                                {currentUser.role === UserRole.Admin && (
                                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                        <button onClick={() => handleOpenModal(s)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                        <button onClick={() => handleDelete(s.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

        {isModalOpen && currentUser.role === UserRole.Admin && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg">
                  <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingStaff ? 'Edit' : 'Add'} Staff Member</h2>
                  <StaffForm staffMember={editingStaff} onSave={handleSave} onCancel={handleCloseModal} />
              </div>
          </div>
        )}
    </div>
  );
};

export default Staff;