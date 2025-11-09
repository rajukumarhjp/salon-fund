import React, { useState } from 'react';

interface LicenseActivationProps {
  onActivate: (key: string) => boolean;
  onSuperAdminClick: () => void;
}

const LicenseActivation: React.FC<LicenseActivationProps> = ({ onActivate, onSuperAdminClick }) => {
  const [licenseKey, setLicenseKey] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const success = onActivate(licenseKey);

    if (!success) {
      setError('Invalid or expired license key. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-auto text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          <h1 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Welcome to ZenSalon
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Activate your license to get started.
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
            <form className="space-y-6" onSubmit={handleActivate}>
              <div>
                  <label htmlFor="license-key" className="block text-sm font-medium text-gray-700 dark:text-gray-300">License Key</label>
                  <input
                    id="license-key"
                    name="license-key"
                    type="text"
                    required
                    className="mt-1 relative block w-full appearance-none rounded-md border border-gray-300 dark:border-gray-600 px-3 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:z-10 focus:border-primary-500 focus:outline-none focus:ring-primary-500 sm:text-sm"
                    placeholder="e.g., ABCD-1234-EFGH"
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                  />
                </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="group relative flex w-full justify-center rounded-md border border-transparent bg-primary-600 py-3 px-4 text-sm font-semibold text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:bg-primary-300 dark:focus:ring-offset-gray-800"
                >
                  {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Activate License'}
                </button>
              </div>
               <div className="text-center text-xs text-gray-500 dark:text-gray-400">
                    <p>Demo key: <strong className="text-primary-500">ABCD-1234-EFGH</strong></p>
               </div>
            </form>
            <div className="relative my-4">
                <div className="absolute inset-0 flex items-center" aria-hidden="true"><div className="w-full border-t border-gray-300 dark:border-gray-600" /></div>
                <div className="relative flex justify-center text-sm"><span className="bg-white dark:bg-gray-800 px-2 text-gray-500 dark:text-gray-400">Or</span></div>
            </div>
             <div>
                <button
                  type="button"
                  onClick={onSuperAdminClick}
                  className="group relative flex w-full justify-center rounded-md border border-gray-300 dark:border-gray-500 bg-white dark:bg-gray-700 py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-800"
                >
                  Platform Owner Login
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LicenseActivation;
