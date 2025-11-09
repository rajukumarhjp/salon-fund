import React, { useState } from 'react';
import { LicenseInfo } from '../types';

interface SettingsProps {
    licenseInfo: LicenseInfo;
    setLicenses: React.Dispatch<React.SetStateAction<LicenseInfo[]>>;
}

const Settings: React.FC<SettingsProps> = ({ licenseInfo, setLicenses }) => {
    const [formData, setFormData] = useState<Partial<LicenseInfo>>({
        salon_name: licenseInfo.salon_name || '',
        owner_email: licenseInfo.owner_email || '',
        salon_logo: licenseInfo.salon_logo || '',
        review_link: licenseInfo.review_link || '',
        salon_phone: licenseInfo.salon_phone || '',
        salon_address: licenseInfo.salon_address || '',
        tax_rate: licenseInfo.tax_rate || 0,
        currency_symbol: licenseInfo.currency_symbol || '₹',
    });
    const [isSaved, setIsSaved] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) : value }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setLicenses(prevLicenses => 
            prevLicenses.map(l => 
                l.license_key === licenseInfo.license_key ? { ...l, ...formData } : l
            )
        );
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
    };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
      
      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md space-y-6">
        <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Salon Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                    <label htmlFor="salon_name" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Salon Name</label>
                    <input type="text" id="salon_name" name="salon_name" value={formData.salon_name} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" required />
                </div>
                 <div>
                    <label htmlFor="owner_email" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Owner Email</label>
                    <input type="email" id="owner_email" name="owner_email" value={formData.owner_email} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" required />
                </div>
            </div>
            <div className="mt-6">
                <label htmlFor="salon_logo" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Salon Logo URL</label>
                <div className="flex items-center space-x-4">
                     <img src={formData.salon_logo} alt="Logo Preview" className="h-16 w-16 rounded-full object-cover bg-gray-200" />
                    <input type="url" id="salon_logo" name="salon_logo" value={formData.salon_logo} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" required />
                </div>
            </div>
        </div>
        
        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Contact Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                 <div>
                    <label htmlFor="salon_phone" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Phone Number</label>
                    <input type="tel" id="salon_phone" name="salon_phone" value={formData.salon_phone} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" />
                </div>
                 <div>
                    <label htmlFor="salon_address" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Address</label>
                    <input type="text" id="salon_address" name="salon_address" value={formData.salon_address} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" />
                </div>
            </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
             <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Financial Settings</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  <div>
                    <label htmlFor="tax_rate" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Tax Rate (%)</label>
                    <input type="number" id="tax_rate" name="tax_rate" value={formData.tax_rate} onChange={handleChange} step="0.01" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" />
                  </div>
                  <div>
                    <label htmlFor="currency_symbol" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Currency Symbol</label>
                    <input type="text" id="currency_symbol" name="currency_symbol" value={formData.currency_symbol} onChange={handleChange} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" />
                  </div>
            </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Marketing Settings</h3>
             <div className="mt-4">
                <label htmlFor="review_link" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Business Review Link</label>
                <input type="url" id="review_link" name="review_link" value={formData.review_link} onChange={handleChange} placeholder="e.g., https://g.page/r/YourSalon/review" className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600" />
            </div>
        </div>

        <div className="flex justify-end items-center space-x-4">
            {isSaved && <p className="text-sm text-green-600">Settings saved successfully!</p>}
            <button type="submit" className="px-5 py-2.5 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition">
                Save Changes
            </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;