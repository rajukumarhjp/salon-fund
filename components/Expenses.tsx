import React, { useState } from 'react';
import { Transaction, LicenseInfo } from '../types';
import TransactionForm from './TransactionForm';
import ExportModal from './ExportModal';
import { exportToCsv, exportToPdf } from '../utils/exportUtils';

interface ExpensesProps {
    transactions: Transaction[];
    setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
    salonId: string;
    licenseInfo: LicenseInfo;
}

const Expenses: React.FC<ExpensesProps> = ({ transactions, setTransactions, salonId, licenseInfo }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

    const expenseTransactions = transactions.filter(t => t.type === 'expense');
    const currencySymbol = licenseInfo.currency_symbol || '₹';
    const formatCurrency = (value: number) => {
         return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value).replace('₹', currencySymbol);
    };

    const handleOpenModal = (transaction: Transaction | null = null) => {
        setEditingTransaction(transaction);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTransaction(null);
        setIsExportOpen(false);
    };

    const handleSave = (transactionData: Partial<Transaction>) => {
        setTransactions(prev => {
            if (editingTransaction) {
                return prev.map(t => t.id === editingTransaction.id ? { ...t, ...transactionData } as Transaction : t);
            } else {
                const newTransaction: Transaction = { id: Date.now(), salonId, type: 'expense', ...transactionData } as Transaction;
                return [newTransaction, ...prev];
            }
        });
        handleCloseModal();
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this expense record?')) {
            setTransactions(prev => prev.filter(t => t.id !== id));
        }
    };
    
    const handleExport = (format: 'csv' | 'pdf', startDate?: Date, endDate?: Date) => {
        let filteredData = expenseTransactions;
        if (startDate && endDate) {
            filteredData = expenseTransactions.filter(t => new Date(t.date) >= startDate && new Date(t.date) <= endDate);
        }

        const dataToExport = filteredData.map(t => ({
            date: new Date(t.date).toLocaleDateString(),
            category: t.category,
            description: t.description,
            amount: formatCurrency(t.amount),
        }));

        if (format === 'csv') {
            exportToCsv(dataToExport, 'expenses_export');
        } else {
            exportToPdf(
                dataToExport,
                [['Date', 'Category', 'Description', 'Amount']],
                dataToExport.map(Object.values),
                'Expenses Report',
                licenseInfo
            );
        }
        handleCloseModal();
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Expenses</h1>
                 <div className="flex space-x-2">
                    <button onClick={() => setIsExportOpen(true)} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center space-x-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        <span>Export</span>
                    </button>
                    <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center space-x-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
                        <span>Add Expense</span>
                    </button>
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" className="px-6 py-3">Date</th>
                                <th scope="col" className="px-6 py-3">Description</th>
                                <th scope="col" className="px-6 py-3 text-right">Amount</th>
                                <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {expenseTransactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(t => (
                                <tr key={t.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                    <td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-gray-800 dark:text-gray-200">{t.description}</p>
                                        <p className="text-xs text-gray-500">{t.category}</p>
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium text-red-600">{formatCurrency(t.amount)}</td>
                                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                        <button onClick={() => handleOpenModal(t)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                        <button onClick={() => handleDelete(t.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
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
                        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingTransaction ? 'Edit' : 'Add'} Expense</h2>
                        <TransactionForm transaction={editingTransaction || { type: 'expense' }} onSave={handleSave} onCancel={handleCloseModal} currencySymbol={currencySymbol} />
                    </div>
                </div>
            )}

            {isExportOpen && (
                <ExportModal 
                    onClose={handleCloseModal}
                    onExport={handleExport}
                    title="Export Expenses"
                />
            )}
        </div>
    );
};

export default Expenses;
