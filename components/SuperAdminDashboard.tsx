import React, { useState, useMemo } from 'react';
import { User, LicenseInfo } from '../types';

const generateLicenseKey = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let key = Array(4).fill(0).map(() => Array(4).fill(0).map(() => chars.charAt(Math.floor(Math.random() * chars.length))).join('')).join('-');
    return key;
};

const LicenseForm: React.FC<{
    license: Partial<LicenseInfo>;
    onSave: (license: Partial<LicenseInfo>) => void;
    onCancel: () => void;
}> = ({ license, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        salon_name: license.salon_name || '',
        owner_email: license.owner_email || '',
        valid_till: license.valid_till ? new Date(license.valid_till).toISOString().split('T')[0] : new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
        salon_logo: license.salon_logo || '',
        review_link: license.review_link || '',
        tax_rate: license.tax_rate || 18,
        currency_symbol: license.currency_symbol || '₹',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...license, ...formData, valid_till: new Date(formData.valid_till).toISOString(), tax_rate: Number(formData.tax_rate) });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="salon_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Salon Name</label>
                    <input type="text" name="salon_name" id="salon_name" value={formData.salon_name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label htmlFor="owner_email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Owner Email</label>
                    <input type="email" name="owner_email" id="owner_email" value={formData.owner_email} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label htmlFor="valid_till" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Valid Until</label>
                    <input type="date" name="valid_till" id="valid_till" value={formData.valid_till} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label htmlFor="salon_logo" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Salon Logo URL</label>
                    <input type="url" name="salon_logo" id="salon_logo" value={formData.salon_logo} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label htmlFor="tax_rate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Tax Rate (%)</label>
                    <input type="number" name="tax_rate" id="tax_rate" value={formData.tax_rate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label htmlFor="currency_symbol" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Currency Symbol</label>
                    <input type="text" name="currency_symbol" id="currency_symbol" value={formData.currency_symbol} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="review_link" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Review Link</label>
                    <input type="url" name="review_link" id="review_link" value={formData.review_link} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">Save License</button>
            </div>
        </form>
    );
};

export const SuperAdminDashboard: React.FC<{
    licenses: LicenseInfo[];
    setLicenses: React.Dispatch<React.SetStateAction<LicenseInfo[]>>;
    onLogout: () => void;
    onViewSalon: (salonId: string) => void;
}> = ({ licenses, setLicenses, onLogout, onViewSalon }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLicense, setEditingLicense] = useState<Partial<LicenseInfo> | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const filteredLicenses = useMemo(() => {
        return licenses.filter(l =>
            l.salon_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            l.owner_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            l.license_key.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [licenses, searchTerm]);

    const handleOpenModal = (license: Partial<LicenseInfo> | null = null) => {
        setEditingLicense(license);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingLicense(null);
    };

    const handleSave = (licenseData: Partial<LicenseInfo>) => {
        setLicenses(prev => {
            if (licenseData.license_key) { // Update
                return prev.map(l => l.license_key === licenseData.license_key ? { ...l, ...licenseData } as LicenseInfo : l);
            } else { // Create
                const newLicense: LicenseInfo = {
                    license_key: generateLicenseKey(),
                    salon_logo: `https://i.pravatar.cc/150?u=${licenseData.salon_name?.replace(/\s/g, '')}`,
                    status: 'active',
                    ...licenseData
                } as LicenseInfo;
                return [newLicense, ...prev];
            }
        });
        handleCloseModal();
    };

    const handleToggleStatus = (key: string, currentStatus: LicenseInfo['status']) => {
        if (currentStatus === 'expired') return;
        const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
        setLicenses(prev => prev.map(l => l.license_key === key ? { ...l, status: newStatus } : l));
    };

    const getStatusBadge = (status: LicenseInfo['status']) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case 'inactive': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
            case 'expired': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
            <nav className="bg-white dark:bg-gray-800 shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex items-center justify-between h-16"><h1 className="text-xl font-bold">Super Admin Dashboard</h1><div className="flex items-center space-x-4"><span>Platform Owner</span><button onClick={onLogout} className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700">Logout</button></div></div></div>
            </nav>
            <main className="p-4 sm:p-6 lg:p-8">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                    <h2 className="text-2xl font-bold">Manage Licenses</h2>
                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                        <input type="text" placeholder="Search by name, email, key..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full sm:w-64 px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm" />
                        <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 flex items-center space-x-2 flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                            <span>Add License</span>
                        </button>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Salon</th>
                                    <th scope="col" className="px-6 py-3">License Key</th>
                                    <th scope="col" className="px-6 py-3">Status</th>
                                    <th scope="col" className="px-6 py-3">Valid Until</th>
                                    <th scope="col" className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLicenses.map(l => (
                                    <tr key={l.license_key} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                        <td className="px-6 py-4 font-medium whitespace-nowrap"><div className="flex items-center"><img src={l.salon_logo} className="h-8 w-8 rounded-full mr-3" /><div>{l.salon_name}<div className="text-xs text-gray-500">{l.owner_email}</div></div></div></td>
                                        <td className="px-6 py-4 font-mono text-xs">{l.license_key}</td>
                                        <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(l.status)}`}>{l.status}</span></td>
                                        <td className="px-6 py-4">{new Date(l.valid_till).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 space-x-2 whitespace-nowrap">
                                            <button onClick={() => onViewSalon(l.license_key)} className="font-medium text-blue-600 dark:text-blue-500 hover:underline">View</button>
                                            <button onClick={() => handleOpenModal(l)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                            <button onClick={() => handleToggleStatus(l.license_key, l.status)} disabled={l.status === 'expired'} className={`font-medium ${l.status === 'active' ? 'text-yellow-600' : 'text-green-600'} hover:underline disabled:text-gray-400`}>{l.status === 'active' ? 'Deactivate' : 'Activate'}</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
             {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl max-h-full overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">{editingLicense?.license_key ? 'Edit' : 'Create New'} License</h2>
                        <LicenseForm license={editingLicense || {}} onSave={handleSave} onCancel={handleCloseModal} />
                    </div>
                </div>
            )}
        </div>
    );
};