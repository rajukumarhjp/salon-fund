

import React, { useState, useEffect } from 'react';
import { Transaction, User } from '../types';

const initialTransactions: Transaction[] = [
// FIX: Added missing `salonId` property to satisfy the Transaction type.
    { id: 1, salonId: 'DUMMY-SALON-ID', type: 'income', category: 'Service', description: 'Haircut & Style', amount: 1200, date: new Date('2023-10-25') },
// FIX: Added missing `salonId` property to satisfy the Transaction type.
    { id: 2, salonId: 'DUMMY-SALON-ID', type: 'expense', category: 'Supplies', description: 'Shampoo & Conditioner', amount: 8500, date: new Date('2023-10-24') },
// FIX: Added missing `salonId` property to satisfy the Transaction type.
    { id: 3, salonId: 'DUMMY-SALON-ID', type: 'income', category: 'Product Sale', description: 'Styling Gel', amount: 750, date: new Date('2023-10-23') },
// FIX: Added missing `salonId` property to satisfy the Transaction type.
    { id: 4, salonId: 'DUMMY-SALON-ID', type: 'expense', category: 'Rent', description: 'October Rent', amount: 50000, date: new Date('2023-10-01') },
];

const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);

const TransactionForm: React.FC<{
    transaction: Partial<Transaction> | null;
    onSave: (transaction: Partial<Transaction>) => void;
    onCancel: () => void;
}> = ({ transaction, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        type: transaction?.type || 'income',
        category: transaction?.category || '',
        description: transaction?.description || '',
        amount: transaction?.amount || '',
        date: transaction?.date ? new Date(transaction.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...transaction,
            ...formData,
            amount: Number(formData.amount),
            date: new Date(formData.date)
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
                <div className="mt-1 flex space-x-4">
                    <label className="flex items-center"><input type="radio" name="type" value="income" checked={formData.type === 'income'} onChange={handleChange} className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300"/> <span className="ml-2">Income</span></label>
                    <label className="flex items-center"><input type="radio" name="type" value="expense" checked={formData.type === 'expense'} onChange={handleChange} className="focus:ring-primary-500 h-4 w-4 text-primary-600 border-gray-300"/> <span className="ml-2">Expense</span></label>
                </div>
            </div>
            <div>
                 <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                 <input type="text" name="description" id="description" value={formData.description} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
            <div className="grid grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                    <input type="text" name="category" id="category" value={formData.category} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
                <div>
                    <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Amount (₹)</label>
                    <input type="number" name="amount" id="amount" value={formData.amount} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
                </div>
            </div>
             <div>
                <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
             <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">Save Transaction</button>
            </div>
        </form>
    );
};


const Finance: React.FC<{currentUser: User}> = ({ currentUser }) => {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

    useEffect(() => {
        // This would be replaced with an API call in a real application
        setTransactions(initialTransactions);
    }, []);

    const handleOpenModal = (transaction: Transaction | null = null) => {
        setEditingTransaction(transaction);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTransaction(null);
    };

    const handleSave = (transactionData: Partial<Transaction>) => {
        if(editingTransaction) {
            setTransactions(transactions.map(t => t.id === editingTransaction.id ? {...t, ...transactionData} as Transaction : t));
        } else {
            const newTransaction: Transaction = { id: Date.now(), salonId: 'DUMMY-SALON-ID', ...transactionData } as Transaction;
            setTransactions([newTransaction, ...transactions]);
        }
        handleCloseModal();
    };
    
    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this transaction?')) {
            setTransactions(transactions.filter(t => t.id !== id));
        }
    };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Finance</h1>
        <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" /></svg>
          <span>Add Transaction</span>
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 px-2">Transaction History</h3>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-6 py-3">Date</th>
                        <th scope="col" className="px-6 py-3">Type</th>
                        <th scope="col" className="px-6 py-3">Description</th>
                        <th scope="col" className="px-6 py-3 text-right">Amount</th>
                        <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(t => (
                        <tr key={t.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                            <td className="px-6 py-4">{new Date(t.date).toLocaleDateString()}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${t.type === 'income' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'}`}>
                                    {t.type}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <p className="font-medium text-gray-800 dark:text-gray-200">{t.description}</p>
                                <p className="text-xs text-gray-500">{t.category}</p>
                            </td>
                            <td className={`px-6 py-4 text-right font-medium ${t.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                {formatCurrency(t.amount)}
                            </td>
                            <td className="px-6 py-4 text-right space-x-2">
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
                  <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingTransaction ? 'Edit' : 'Add'} Transaction</h2>
                  <TransactionForm transaction={editingTransaction} onSave={handleSave} onCancel={handleCloseModal} />
              </div>
          </div>
        )}
    </div>
  );
};

export default Finance;