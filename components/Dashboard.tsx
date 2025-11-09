import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Appointment, Customer, LicenseInfo, Product, Transaction } from '../types';

const StatCard: React.FC<{title: string, value: string | number, icon: React.ReactElement, change?: string, changeType?: 'increase' | 'decrease'}> = ({ title, value, icon, change, changeType }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md flex items-center justify-between transition-all hover:shadow-lg hover:-translate-y-1">
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
             {change && <p className={`text-xs mt-1 ${changeType === 'increase' ? 'text-green-500' : 'text-red-500'}`}>{change}</p>}
        </div>
        <div className="bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-300 rounded-full p-3">
            {icon}
        </div>
    </div>
);

interface DashboardProps {
    appointments: Appointment[];
    customers: Customer[];
    transactions: Transaction[];
    products: Product[];
    licenseInfo: LicenseInfo;
}

const Dashboard: React.FC<DashboardProps> = ({ appointments, customers, transactions, products, licenseInfo }) => {
    const today = new Date();
    const todaysAppointments = appointments.filter(a => new Date(a.dateTime).toDateString() === today.toDateString()).length;
    
    const monthlyIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const monthlyExpenses = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    const lowStockItems = products.filter(p => p.stock_level <= p.reorder_level).length;

    const upcomingReminders = customers
        .filter(c => c.nextRecommendedVisit && new Date(c.nextRecommendedVisit) > today && (new Date(c.nextRecommendedVisit).getTime() - today.getTime()) / (1000 * 3600 * 24) <= 7)
        .sort((a, b) => new Date(a.nextRecommendedVisit!).getTime() - new Date(b.nextRecommendedVisit!).getTime());

    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR', // Default, will be overridden by symbol if available
            currencyDisplay: 'symbol',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(value).replace('₹', licenseInfo.currency_symbol || '₹');
    };

    // Aggregate transaction data by month for the chart
    const monthlyChartData = transactions.reduce((acc, t) => {
        const month = new Date(t.date).toLocaleString('default', { month: 'short' });
        if (!acc[month]) {
            acc[month] = { name: month, Income: 0, Expenses: 0 };
        }
        if (t.type === 'income') {
            acc[month].Income += t.amount;
        } else {
            acc[month].Expenses += t.amount;
        }
        return acc;
    }, {} as Record<string, {name: string, Income: number, Expenses: number}>);
    const chartData = Object.values(monthlyChartData);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Today's Appointments" value={todaysAppointments} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} />
                <StatCard title="Total Customers" value={customers.length} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
                <StatCard title="Low Stock Items" value={lowStockItems} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
                <StatCard title="Monthly Profit" value={formatCurrency(monthlyIncome - monthlyExpenses)} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Financial Overview</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.2)"/>
                                <XAxis dataKey="name" tick={{ fill: 'rgb(107 114 128)' }} />
                                <YAxis tickFormatter={(value) => `${licenseInfo.currency_symbol || '₹'}${Number(value) / 1000}K`} tick={{ fill: 'rgb(107 114 128)' }} />
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(31, 41, 55, 0.8)', border: 'none', color: '#fff' }} formatter={(value) => formatCurrency(Number(value))}/>
                                <Legend />
                                <Bar dataKey="Income" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]}/>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Upcoming Visit Reminders</h3>
                    <div className="space-y-3 max-h-[300px] overflow-y-auto">
                        {upcomingReminders.length > 0 ? (
                            upcomingReminders.map(customer => (
                                <div key={customer.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-sm">{customer.name}</p>
                                        <p className="text-xs text-gray-500">{customer.phone}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-semibold text-sm text-primary-600 dark:text-primary-400">{new Date(customer.nextRecommendedVisit!).toLocaleDateString()}</p>
                                        <p className="text-xs text-gray-500">Recommended</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-10">No upcoming reminders.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;