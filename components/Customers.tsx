import React, { useState } from 'react';
import { Customer, LicenseInfo } from '../types';
import ExportModal from './ExportModal';
import { exportToCsv, exportToPdf } from '../utils/exportUtils';

const CustomerForm: React.FC<{
    customer: Partial<Customer> | null;
    onSave: (customer: Partial<Customer>) => void;
    onCancel: () => void;
}> = ({ customer, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        name: customer?.name || '',
        phone: customer?.phone || '',
        email: customer?.email || '',
        notes: customer?.notes || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...customer, ...formData });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
             <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</label>
                <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
             <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Phone</label>
                <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
             <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
             <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
                <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"></textarea>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">Save Customer</button>
            </div>
        </form>
    );
};

interface CustomersProps {
    customers: Customer[];
    setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
    salonId: string;
    licenseInfo: LicenseInfo;
}

const Customers: React.FC<CustomersProps> = ({ customers, setCustomers, salonId, licenseInfo }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

     const handleOpenModal = (customer: Customer | null = null) => {
        setEditingCustomer(customer);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingCustomer(null);
        setIsExportOpen(false);
    };

    const handleSave = (customerData: Partial<Customer>) => {
        setCustomers(prev => {
            if (editingCustomer) {
                return prev.map(c => c.id === editingCustomer.id ? { ...c, ...customerData } as Customer : c);
            } else {
                const newCustomer: Customer = {
                    id: Date.now(),
                    salonId,
                    lastVisit: new Date(),
                    ...customerData
                } as Customer;
                return [newCustomer, ...prev];
            }
        });
        handleCloseModal();
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            setCustomers(prev => prev.filter(c => c.id !== id));
        }
    };
    
    const handleExport = (format: 'csv' | 'pdf', startDate?: Date, endDate?: Date) => {
        let filteredData = customers;
        if (startDate && endDate) {
            filteredData = customers.filter(c => new Date(c.lastVisit) >= startDate && new Date(c.lastVisit) <= endDate);
        }

        const dataToExport = filteredData.map(c => ({
            name: c.name,
            phone: c.phone,
            email: c.email,
            last_visit: new Date(c.lastVisit).toLocaleDateString(),
            notes: c.notes || '',
        }));

        if (format === 'csv') {
            exportToCsv(dataToExport, 'customers_export');
        } else {
            exportToPdf(
                dataToExport,
                [['Name', 'Phone', 'Email', 'Last Visit', 'Notes']],
                dataToExport.map(Object.values),
                'Customers Report',
                licenseInfo
            );
        }
        handleCloseModal();
    };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Customers</h1>
        <div className="flex space-x-2">
            <button onClick={() => setIsExportOpen(true)} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                <span>Export</span>
            </button>
            <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center space-x-2">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                <span>Add Customer</span>
            </button>
        </div>
      </div>
      
       <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-6 py-3">Name</th>
                        <th scope="col" className="px-6 py-3">Contact</th>
                        <th scope="col" className="px-6 py-3">Last Visit</th>
                        <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    {customers.map(c => (
                        <tr key={c.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{c.name}</td>
                            <td className="px-6 py-4">
                                <div className="flex flex-col">
                                    <span>{c.phone}</span>
                                    <span className="text-xs text-gray-500">{c.email}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">{new Date(c.lastVisit).toLocaleDateString()}</td>
                            <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                <button onClick={() => handleOpenModal(c)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                <button onClick={() => handleDelete(c.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

       {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg">
                  <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingCustomer ? 'Edit' : 'Add'} Customer</h2>
                  <CustomerForm customer={editingCustomer} onSave={handleSave} onCancel={handleCloseModal} />
              </div>
          </div>
      )}

      {isExportOpen && (
        <ExportModal 
            onClose={handleCloseModal}
            onExport={handleExport}
            title="Export Customers"
        />
      )}
    </div>
  );
};

export default Customers;