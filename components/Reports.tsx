import React, { useState, useCallback } from 'react';
import { predictRevenue } from '../services/geminiService';
import { Transaction, LicenseInfo, Customer } from '../types';

interface ReportsProps {
    transactions: Transaction[];
    customers: Customer[];
    licenseInfo: LicenseInfo | null;
}

const Reports: React.FC<ReportsProps> = ({ transactions, customers, licenseInfo }) => {
    const [prediction, setPrediction] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [broadcastMessage, setBroadcastMessage] = useState('');

    const handlePredict = useCallback(async () => {
        setIsLoading(true);
        setPrediction('');
        setError('');
        try {
            const result = await predictRevenue(transactions, licenseInfo?.currency_symbol || '₹');
            setPrediction(result);
        } catch (err) {
            setError('Failed to get prediction.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [transactions, licenseInfo]);

    const handleSendBroadcast = () => {
        if (!broadcastMessage.trim()) {
            alert('Please enter a message to send.');
            return;
        }
        
        let finalMessage = broadcastMessage;
        if (licenseInfo?.review_link) {
            finalMessage += `\n\nWe'd love to hear your feedback! Please leave us a review: ${licenseInfo.review_link}`;
        }

        const recipientCount = customers.length;
        alert(`Broadcast Sent!\n\nMessage:\n"${finalMessage}"\n\nThis message has been sent to ${recipientCount} customers.`);
        setBroadcastMessage('');
    };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports & Marketing</h1>
      
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <div className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-4 mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">AI Revenue Prediction</h3>
            <button
                onClick={handlePredict}
                disabled={isLoading}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition disabled:bg-primary-300 flex items-center w-full sm:w-auto justify-center"
            >
                {isLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Predicting...
                    </>
                ) : (
                   'Predict Next Month Revenue'
                )}
            </button>
        </div>

        <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg min-h-[120px]">
            {isLoading && <p className="text-gray-600 dark:text-gray-400">The AI is analyzing your data... please wait.</p>}
            {error && <p className="text-red-500">{error}</p>}
            {prediction && <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{prediction}</p>}
            {!isLoading && !prediction && !error && <p className="text-gray-500 dark:text-gray-400">Click the button to generate a revenue forecast for the upcoming month. Make sure your Gemini API key is configured.</p>}
        </div>
      </div>

       <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Monthly Customer Broadcast</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Send a message to all your customers. Your business review link from settings will be automatically attached.</p>
        <textarea 
            value={broadcastMessage}
            onChange={(e) => setBroadcastMessage(e.target.value)}
            rows={4}
            placeholder="Type your new announcement or special offer here..."
            className="w-full p-2.5 bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:border-gray-600"
        />
        <div className="text-right mt-4">
             <button onClick={handleSendBroadcast} className="px-5 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition">
                Send to {customers.length} Customers
            </button>
        </div>
      </div>
    </div>
  );
};

export default Reports;