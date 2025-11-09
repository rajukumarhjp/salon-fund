import React, { useState } from 'react';
import { Service, LicenseInfo } from '../types';

const ServiceForm: React.FC<{
    service: Partial<Service> | null;
    onSave: (service: Partial<Service>) => void;
    onCancel: () => void;
    currencySymbol: string;
}> = ({ service, onSave, onCancel, currencySymbol }) => {
    const [formData, setFormData] = useState({
        name: service?.name || '',
        price: service?.price || '',
        duration: service?.duration || '',
        category: service?.category || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

     const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ 
            ...service, 
            ...formData, 
            price: Number(formData.price),
            duration: Number(formData.duration)
        });
    };
    
    return (
         <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Service Name</label>
                <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price ({currencySymbol})</label>
                    <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                 <div>
                    <label htmlFor="duration" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (min)</label>
                    <input type="number" name="duration" id="duration" value={formData.duration} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
            </div>
             <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <input type="text" name="category" id="category" value={formData.category} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">Save Service</button>
            </div>
        </form>
    );
};

interface ServicesProps {
    services: Service[];
    setServices: React.Dispatch<React.SetStateAction<Service[]>>;
    salonId: string;
    licenseInfo: LicenseInfo;
}

const Services: React.FC<ServicesProps> = ({ services, setServices, salonId, licenseInfo }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);

    const currencySymbol = licenseInfo.currency_symbol || '₹';
    const formatCurrency = (value: number) => {
         return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value).replace('₹', currencySymbol);
    };

    const handleOpenModal = (service: Service | null = null) => {
        setEditingService(service);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingService(null);
    };

    const handleSave = (serviceData: Partial<Service>) => {
        setServices(prev => {
            if (editingService) {
                return prev.map(s => s.id === editingService.id ? { ...s, ...serviceData } as Service : s);
            } else {
                const newService: Service = { id: Date.now(), salonId, ...serviceData } as Service;
                return [newService, ...prev];
            }
        });
        handleCloseModal();
    };

     const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this service?')) {
            setServices(prev => prev.filter(s => s.id !== id));
        }
    };
    
  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Services</h1>
        <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center space-x-2">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            <span>Add Service</span>
        </button>
      </div>

       <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-6 py-3">Service Name</th>
                        <th scope="col" className="px-6 py-3">Category</th>
                        <th scope="col" className="px-6 py-3">Duration</th>
                        <th scope="col" className="px-6 py-3 text-right">Price</th>
                        <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    {services.map(s => (
                        <tr key={s.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{s.name}</td>
                            <td className="px-6 py-4">{s.category}</td>
                            <td className="px-6 py-4">{s.duration} min</td>
                            <td className="px-6 py-4 text-right font-semibold">{formatCurrency(s.price)}</td>
                            <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                <button onClick={() => handleOpenModal(s)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                <button onClick={() => handleDelete(s.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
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
                  <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingService ? 'Edit' : 'Add'} Service</h2>
                  <ServiceForm service={editingService} onSave={handleSave} onCancel={handleCloseModal} currencySymbol={currencySymbol} />
              </div>
          </div>
      )}
    </div>
  );
};

export default Services;