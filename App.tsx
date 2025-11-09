import React, { useState, useEffect, useCallback } from 'react';
import LicenseActivation from './components/LicenseActivation';
import Login from './components/Login';
import Layout from './components/Layout';
// A new file for mock data to keep App.tsx clean
import { LicenseInfo, User, UserRole, Appointment, Customer, Service, StaffMember, Transaction, Product, AppointmentStatus } from './types';
import Dashboard from './components/Dashboard';
import Appointments from './components/Appointments';
import Customers from './components/Customers';
import Services from './components/Services';
import Staff from './components/Staff';
import Reports from './components/Reports';
import Settings from './components/Settings';
import Income from './components/Income';
import Expenses from './components/Expenses';
import Inventory from './components/Inventory';
import { SuperAdminDashboard } from './components/SuperAdminDashboard';
import { MOCK_DATA } from './mockData';

enum AppState {
  LOADING,
  NEEDS_LICENSE,
  NEEDS_LOGIN,
  LOGGED_IN,
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.LOADING);
  const [activeLicense, setActiveLicense] = useState<LicenseInfo | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  
  // Super Admin state for viewing other salons
  const [viewingSalonId, setViewingSalonId] = useState<string | null>(null);

  // Global Multi-Salon Data Store
  const [allLicenses, setAllLicenses] = useState<LicenseInfo[]>(MOCK_DATA.licenses);
  const [allUsers, setAllUsers] = useState<User[]>(MOCK_DATA.users);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>(MOCK_DATA.appointments);
  const [allCustomers, setAllCustomers] = useState<Customer[]>(MOCK_DATA.customers);
  const [allServices, setAllServices] = useState<Service[]>(MOCK_DATA.services);
  const [allStaff, setAllStaff] = useState<StaffMember[]>(MOCK_DATA.staff);
  const [allTransactions, setAllTransactions] = useState<Transaction[]>(MOCK_DATA.transactions);
  const [allProducts, setAllProducts] = useState<Product[]>(MOCK_DATA.products);
  
  // Determine which salon's data to display
  const effectiveSalonId = viewingSalonId || activeLicense?.license_key;
  const effectiveLicenseInfo = allLicenses.find(l => l.license_key === effectiveSalonId) || null;

  // Filtered data for the active salon
  const salonData = {
    appointments: allAppointments.filter(a => a.salonId === effectiveSalonId),
    customers: allCustomers.filter(c => c.salonId === effectiveSalonId),
    services: allServices.filter(s => s.salonId === effectiveSalonId),
    staff: allStaff.filter(s => s.salonId === effectiveSalonId),
    transactions: allTransactions.filter(t => t.salonId === effectiveSalonId),
    products: allProducts.filter(p => p.salonId === effectiveSalonId),
  };

  // On initial load, check for a stored license.
  useEffect(() => {
    try {
      const storedLicenseKey = localStorage.getItem('salonLicenseKey');
      if (storedLicenseKey) {
        const foundLicense = allLicenses.find(l => l.license_key === storedLicenseKey);
        if (foundLicense && new Date(foundLicense.valid_till) > new Date() && foundLicense.status === 'active') {
          setActiveLicense(foundLicense);
          setAppState(AppState.NEEDS_LOGIN);
        } else {
          localStorage.removeItem('salonLicenseKey');
          setAppState(AppState.NEEDS_LICENSE);
        }
      } else {
        setAppState(AppState.NEEDS_LICENSE);
      }
    } catch (error) {
      console.error("Error handling stored license", error);
      localStorage.removeItem('salonLicenseKey');
      setAppState(AppState.NEEDS_LICENSE);
    }
  }, [allLicenses]);

  // --- HANDLER FUNCTIONS ---

  const handleActivate = useCallback((licenseKey: string) => {
    const foundLicense = allLicenses.find(l => l.license_key.toUpperCase() === licenseKey.toUpperCase());
    if (foundLicense && new Date(foundLicense.valid_till) > new Date() && foundLicense.status === 'active') {
      localStorage.setItem('salonLicenseKey', foundLicense.license_key);
      setActiveLicense(foundLicense);
      setAppState(AppState.NEEDS_LOGIN);
      return true;
    }
    return false;
  }, [allLicenses]);
  
  const handleLogin = useCallback((user: User) => {
    setCurrentUser(user);
    setCurrentPage('dashboard');
    setAppState(AppState.LOGGED_IN);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('salonLicenseKey');
    setActiveLicense(null);
    setCurrentUser(null);
    setViewingSalonId(null);
    setAppState(AppState.NEEDS_LICENSE);
  }, []);
  
  const handleSwitchUser = useCallback(() => {
    setCurrentUser(null);
    setAppState(AppState.NEEDS_LOGIN);
  }, []);

  // Super Admin Handlers
  const handleViewSalon = (salonId: string) => {
    if (currentUser?.role === UserRole.SuperAdmin) {
      setViewingSalonId(salonId);
      setCurrentPage('dashboard');
    }
  };

  const handleExitViewMode = () => setViewingSalonId(null);
  
  // --- RENDER LOGIC ---

  const renderSalonPage = () => {
    if (!effectiveLicenseInfo) return <div>Error: Salon data not found.</div>;
    
    switch (currentPage) {
      case 'dashboard': return <Dashboard appointments={salonData.appointments} customers={salonData.customers} transactions={salonData.transactions} products={salonData.products} licenseInfo={effectiveLicenseInfo} />;
      case 'appointments': return <Appointments appointments={salonData.appointments} setAppointments={setAllAppointments} customers={salonData.customers} setCustomers={setAllCustomers} services={salonData.services} staff={salonData.staff} salonId={effectiveSalonId!} licenseInfo={effectiveLicenseInfo} />;
      case 'customers': return <Customers customers={salonData.customers} setCustomers={setAllCustomers} salonId={effectiveSalonId!} licenseInfo={effectiveLicenseInfo} />;
      case 'services': return <Services services={salonData.services} setServices={setAllServices} salonId={effectiveSalonId!} licenseInfo={effectiveLicenseInfo} />;
      case 'staff': return <Staff staff={salonData.staff} setStaff={setAllStaff} salonId={effectiveSalonId!} currentUser={currentUser!} />;
      case 'income': return <Income transactions={salonData.transactions} setTransactions={setAllTransactions} salonId={effectiveSalonId!} licenseInfo={effectiveLicenseInfo} />;
      case 'expenses': return <Expenses transactions={salonData.transactions} setTransactions={setAllTransactions} salonId={effectiveSalonId!} licenseInfo={effectiveLicenseInfo} />;
      case 'inventory': return <Inventory products={salonData.products} setProducts={setAllProducts} salonId={effectiveSalonId!} />;
      case 'reports': return <Reports transactions={salonData.transactions} customers={salonData.customers} licenseInfo={effectiveLicenseInfo} />;
      case 'settings': return <Settings licenseInfo={effectiveLicenseInfo} setLicenses={setAllLicenses} />;
      default: return <Dashboard appointments={salonData.appointments} customers={salonData.customers} transactions={salonData.transactions} products={salonData.products} licenseInfo={effectiveLicenseInfo} />;
    }
  };
  
  switch (appState) {
    case AppState.LOADING:
      return <div className="flex items-center justify-center min-h-screen"><div className="w-16 h-16 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>;

    case AppState.NEEDS_LICENSE:
      return <LicenseActivation onActivate={handleActivate} onSuperAdminClick={() => {
        const saUser = allUsers.find(u => u.role === UserRole.SuperAdmin);
        if(saUser) {
            setActiveLicense({} as LicenseInfo); // Dummy license for login
            handleLogin(saUser);
        }
      }} />;
      
    case AppState.NEEDS_LOGIN:
      if (activeLicense) {
        const salonUsers = allUsers.filter(u => u.role !== UserRole.SuperAdmin);
        return <Login users={salonUsers} onLogin={handleLogin} salonName={activeLicense.salon_name} />;
      }
      setAppState(AppState.NEEDS_LICENSE); // Should not happen, but as a fallback
      return null;

    case AppState.LOGGED_IN:
      if (currentUser?.role === UserRole.SuperAdmin && !viewingSalonId) {
        return <SuperAdminDashboard licenses={allLicenses} setLicenses={setAllLicenses} onLogout={handleLogout} onViewSalon={handleViewSalon} />;
      }
      if (currentUser && effectiveLicenseInfo) {
        return (
          <Layout
            licenseInfo={effectiveLicenseInfo}
            currentUser={currentUser}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            handleLogout={handleLogout}
            handleSwitchUser={handleSwitchUser}
            isViewingAsAdmin={!!viewingSalonId}
            onExitViewMode={handleExitViewMode}
          >
            {renderSalonPage()}
          </Layout>
        );
      }
      handleLogout(); // Fallback if state is inconsistent
      return null;
      
    default:
        return <div>An unexpected error occurred. Please refresh the page.</div>;
  }
};

export default App;
// A new file for mock data to keep App.tsx clean
interface MockData {
    licenses: LicenseInfo[];
    users: User[];
    appointments: Appointment[];
    customers: Customer[];
    services: Service[];
    staff: StaffMember[];
    transactions: Transaction[];
    products: Product[];
}
const MOCK_DATA: MockData = {
    licenses: [
        { license_key: 'ABCD-1234-EFGH', salon_name: 'Glam Studio', salon_logo: 'https://i.pravatar.cc/150?u=glam', owner_email: 'info@glam.com', valid_till: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(), status: 'active', salon_phone: '9876543210', salon_address: '123 Fashion Ave, Mumbai', tax_rate: 18, currency_symbol: '₹', review_link: 'https://g.page/r/YourSalon/review' },
        { license_key: 'WXYZ-5678-KLMN', salon_name: 'The Modern Man', salon_logo: 'https://i.pravatar.cc/150?u=modern', owner_email: 'contact@modernman.com', valid_till: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(), status: 'active', salon_phone: '9876543211', salon_address: '456 Dapper St, Delhi', tax_rate: 12, currency_symbol: '₹' },
        { license_key: 'PQRS-9012-TUVW', salon_name: 'Curls & Co.', salon_logo: 'https://i.pravatar.cc/150?u=curls', owner_email: 'support@curls.co', valid_till: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString(), status: 'expired', salon_phone: '9876543212', salon_address: '789 Beauty Blvd, Bangalore', tax_rate: 18, currency_symbol: '₹' },
    ],
    users: [
        { id: 1, name: 'Glam Studio (Admin)', role: UserRole.Admin },
        { id: 2, name: 'Jessica (Staff)', role: UserRole.Staff, staffId: 101 },
        { id: 3, name: 'Platform Owner', role: UserRole.SuperAdmin, username: 'raavatt', password: 'raavatt123' },
    ],
    appointments: [
// FIX: Use AppointmentStatus enum for `status` property to match the type definition.
        { id: 1, salonId: 'ABCD-1234-EFGH', customerId: 1, serviceId: 1, staffId: 101, dateTime: new Date(new Date().setDate(new Date().getDate() + 1)), status: AppointmentStatus.Booked },
// FIX: Use AppointmentStatus enum for `status` property to match the type definition.
        { id: 2, salonId: 'ABCD-1234-EFGH', customerId: 2, serviceId: 3, staffId: 102, dateTime: new Date(new Date().setDate(new Date().getDate() - 1)), status: AppointmentStatus.Completed },
    ],
    customers: [
        { id: 1, salonId: 'ABCD-1234-EFGH', name: 'Priya Sharma', phone: '555-0101', email: 'priya.s@example.com', lastVisit: new Date('2023-10-15') },
        { id: 2, salonId: 'ABCD-1234-EFGH', name: 'Rohan Mehta', phone: '555-0102', email: 'rohan.m@example.com', lastVisit: new Date('2023-10-20') },
    ],
    services: [
        { id: 1, salonId: 'ABCD-1234-EFGH', name: 'Women\'s Haircut', price: 800, duration: 45, category: 'Cutting' },
        { id: 3, salonId: 'ABCD-1234-EFGH', name: 'Full Color', price: 3500, duration: 120, category: 'Coloring' },
    ],
    staff: [
        { id: 101, salonId: 'ABCD-1234-EFGH', name: 'Jessica', email: 'jessica@glam.com', phone: '555-0111' },
        { id: 102, salonId: 'ABCD-1234-EFGH', name: 'Michael', email: 'michael@glam.com', phone: '555-0112' },
    ],
    transactions: [
        { id: 1, salonId: 'ABCD-1234-EFGH', type: 'income', category: 'Service', description: 'Haircut & Style', amount: 1200, date: new Date() },
        { id: 2, salonId: 'ABCD-1234-EFGH', type: 'expense', category: 'Supplies', description: 'Shampoo', amount: 8500, date: new Date() },
    ],
    products: [
        { id: 1, salonId: 'ABCD-1234-EFGH', name: 'Keratin Shampoo', brand: 'L\'Oréal', category: 'Hair Care', supplier: 'Beauty Supplies Inc.', stock_level: 15, reorder_level: 10, price: 1200 },
        { id: 2, salonId: 'ABCD-1234-EFGH', name: 'Styling Gel', brand: 'Gatsby', category: 'Styling', supplier: 'Beauty Supplies Inc.', stock_level: 8, reorder_level: 10, price: 550 },
    ]
};