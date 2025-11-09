import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
  salonName: string;
}

const Login: React.FC<LoginProps> = ({ users, onLogin, salonName }) => {
    const [selectedUserId, setSelectedUserId] = useState<string>('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // Pre-select the first user if the list is not for super admin
        if (users.length > 0 && users[0].role !== UserRole.SuperAdmin) {
            setSelectedUserId(users[0].id.toString());
        } else if (users.length > 0 && users[0].role === UserRole.SuperAdmin) {
            setSelectedUserId(users[0].id.toString());
        }
    }, [users]);
    
    const selectedUser = users.find(u => u.id.toString() === selectedUserId);
    const isSuperAdminLogin = selectedUser?.role === UserRole.SuperAdmin;

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        setTimeout(() => {
            if (isSuperAdminLogin) {
                if (username === selectedUser.username && password === selectedUser.password) {
                    onLogin(selectedUser);
                } else {
                    setError('Invalid Super Admin credentials.');
                    setIsLoading(false);
                }
            } else {
                if (selectedUser) {
                    onLogin(selectedUser);
                } else {
                    setError('Please select a valid profile.');
                    setIsLoading(false);
                }
            }
        }, 500);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
            <div className="w-full max-w-sm space-y-8">
                <div className="text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-auto text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                    </svg>
                    <h1 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                       {salonName ? `Welcome to ${salonName}`: "Super Admin Login"}
                    </h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        {isSuperAdminLogin ? 'Enter your administrator credentials.' : 'Choose your profile to sign in.'}
                    </p>
                </div>
                <form className="mt-8 space-y-6 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md" onSubmit={handleLogin}>
                    {isSuperAdminLogin ? (
                        <>
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Username</label>
                                <input type="text" name="username" id="username" value={username} onChange={e => setUsername(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600" />
                            </div>
                             <div>
                                <label htmlFor="password-sa" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                                <input type="password" name="password-sa" id="password-sa" value={password} onChange={e => setPassword(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600" />
                            </div>
                        </>
                    ) : (
                        <div>
                            <label htmlFor="user-select" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Select Profile</label>
                            <select id="user-select" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} required className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="" disabled>-- Select a user --</option>
                                {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                            </select>
                        </div>
                    )}

                    {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                    <div className="pt-2">
                        <button type="submit" disabled={isLoading} className="w-full flex justify-center rounded-md border border-transparent bg-primary-600 py-3 px-4 text-sm font-semibold text-white hover:bg-primary-700 disabled:bg-primary-300">
                            {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Sign In'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
