import React, { useState } from 'react';
import { Appointment, AppointmentStatus, Service, StaffMember, Customer, LicenseInfo } from '../types';
import ExportModal from './ExportModal';
import { exportToCsv, exportToPdf } from '../utils/exportUtils';

const AppointmentForm: React.FC<{
    appointment: Partial<Appointment> | null;
    customers: Customer[];
    services: Service[];
    staff: StaffMember[];
    onSave: (appointment: Partial<Appointment>) => void;
    onCancel: () => void;
}> = ({ appointment, customers, services, staff, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        customerId: appointment?.customerId || '',
        serviceId: appointment?.serviceId || '',
        staffId: appointment?.staffId || '',
        dateTime: appointment?.dateTime ? new Date(appointment.dateTime).toISOString().slice(0, 16) : '',
        status: appointment?.status || AppointmentStatus.Booked,
        notes: appointment?.notes || '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            ...appointment,
            ...formData,
            customerId: Number(formData.customerId),
            serviceId: Number(formData.serviceId),
            staffId: Number(formData.staffId),
            dateTime: new Date(formData.dateTime),
        });
    };
    
    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label htmlFor="customerId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Customer</label>
                <select name="customerId" id="customerId" value={formData.customerId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600">
                    <option value="">Select a customer</option>
                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="serviceId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Service</label>
                <select name="serviceId" id="serviceId" value={formData.serviceId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600">
                    <option value="">Select a service</option>
                    {services.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="staffId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Staff Member</label>
                <select name="staffId" id="staffId" value={formData.staffId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600">
                    <option value="">Select a staff member</option>
                    {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="dateTime" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Date & Time</label>
                <input type="datetime-local" name="dateTime" id="dateTime" value={formData.dateTime} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"/>
            </div>
             <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                <select name="status" id="status" value={formData.status} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600">
                    {Object.values(AppointmentStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
            <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
                <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={3} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600"></textarea>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600">Cancel</button>
                <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">Save</button>
            </div>
        </form>
    )
};

const FollowUpModal: React.FC<{
    appointment: Appointment;
    customer: Customer;
    service: Service;
    licenseInfo: LicenseInfo;
    onSetReminder: (customerId: number, date: Date) => void;
    onClose: () => void;
}> = ({ appointment, customer, service, licenseInfo, onSetReminder, onClose }) => {
    const today = new Date();
    today.setDate(today.getDate() + 30);
    const [reminderDate, setReminderDate] = useState(today.toISOString().split('T')[0]);
    
    const handleSetReminder = () => {
        onSetReminder(customer.id, new Date(reminderDate));
        alert(`Next visit reminder set for ${customer.name} on ${new Date(reminderDate).toLocaleDateString()}.`);
        onClose();
    };

    const handleSendBill = () => {
        const taxRate = licenseInfo.tax_rate || 0;
        const taxAmount = (service.price * taxRate) / 100;
        const total = service.price + taxAmount;
        const currency = licenseInfo.currency_symbol || '₹';
        alert(`E-Bill Sent!\n\nTo: ${customer.email}\nService: ${service.name}\nAmount: ${currency}${service.price}\nTax (${taxRate}%): ${currency}${taxAmount.toFixed(2)}\nTotal: ${currency}${total.toFixed(2)}\n\nThank you for your visit!`);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md">
                <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Follow-up for {customer.name}</h2>
                <div className="space-y-4">
                    <button onClick={handleSendBill} className="w-full px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700">Send E-Bill</button>
                    <div>
                        <label htmlFor="reminderDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Next Recommended Visit Date</label>
                        <input type="date" id="reminderDate" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-gray-700 dark:border-gray-600" />
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-500 dark:hover:bg-gray-600">Close</button>
                        <button onClick={handleSetReminder} className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700">Set Reminder</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface AppointmentsProps {
    appointments: Appointment[];
    setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>;
    customers: Customer[];
    setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
    services: Service[];
    staff: StaffMember[];
    salonId: string;
    licenseInfo: LicenseInfo;
}

const Appointments: React.FC<AppointmentsProps> = ({ appointments, setAppointments, customers, setCustomers, services, staff, salonId, licenseInfo }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isFollowUpOpen, setIsFollowUpOpen] = useState(false);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

    const handleOpenModal = (appointment: Appointment | null = null) => {
        setEditingAppointment(appointment);
        setIsModalOpen(true);
    };
    
    const handleOpenFollowUp = (appointment: Appointment) => {
        setSelectedAppointment(appointment);
        setIsFollowUpOpen(true);
    };

    const handleCloseModals = () => {
        setIsModalOpen(false);
        setEditingAppointment(null);
        setIsFollowUpOpen(false);
        setSelectedAppointment(null);
        setIsExportOpen(false);
    };

    const handleSave = (appointmentData: Partial<Appointment>) => {
        setAppointments(prev => {
            if (editingAppointment) { // Update
                return prev.map(a => a.id === editingAppointment.id ? { ...a, ...appointmentData } as Appointment : a);
            } else { // Create
                const newAppointment: Appointment = { id: Date.now(), salonId, ...appointmentData } as Appointment;
                return [newAppointment, ...prev];
            }
        });
        handleCloseModals();
    };

    const handleDelete = (id: number) => {
        if (window.confirm('Are you sure you want to delete this appointment?')) {
            setAppointments(prev => prev.filter(a => a.id !== id));
        }
    };
    
    const handleSetReminder = (customerId: number, date: Date) => {
        setCustomers(prev => prev.map(c => c.id === customerId ? { ...c, nextRecommendedVisit: date } : c));
    };

    const handleExport = (format: 'csv' | 'pdf', startDate?: Date, endDate?: Date) => {
        let filteredData = appointments;
        if (startDate && endDate) {
            filteredData = appointments.filter(a => new Date(a.dateTime) >= startDate && new Date(a.dateTime) <= endDate);
        }

        const dataToExport = filteredData.map(app => ({
            customer: customers.find(c => c.id === app.customerId)?.name || 'N/A',
            service: services.find(s => s.id === app.serviceId)?.name || 'N/A',
            staff: staff.find(s => s.id === app.staffId)?.name || 'N/A',
            date: new Date(app.dateTime).toLocaleDateString(),
            time: new Date(app.dateTime).toLocaleTimeString(),
            status: app.status,
        }));

        if (format === 'csv') {
            exportToCsv(dataToExport, 'appointments_export');
        } else {
            exportToPdf(
                dataToExport,
                [['Customer', 'Service', 'Staff', 'Date', 'Time', 'Status']],
                dataToExport.map(Object.values),
                'Appointments Report',
                licenseInfo
            );
        }
        handleCloseModals();
    };

    const getStatusBadge = (status: AppointmentStatus) => {
        switch(status) {
            case AppointmentStatus.Booked: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
            case AppointmentStatus.Completed: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
            case AppointmentStatus.Cancelled: return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        }
    };
    
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Appointments</h1>
        <div className="flex space-x-2">
            <button onClick={() => setIsExportOpen(true)} className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                <span>Export</span>
            </button>
            <button onClick={() => handleOpenModal()} className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                <span>Book Appointment</span>
            </button>
        </div>
      </div>
      
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                    <tr>
                        <th scope="col" className="px-6 py-3">Customer</th>
                        <th scope="col" className="px-6 py-3">Service</th>
                        <th scope="col" className="px-6 py-3">Staff</th>
                        <th scope="col" className="px-6 py-3">Date & Time</th>
                        <th scope="col" className="px-6 py-3">Status</th>
                        <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody>
                    {appointments.sort((a,b) => new Date(b.dateTime).getTime() - new Date(a.dateTime).getTime()).map(app => {
                        const customer = customers.find(c => c.id === app.customerId);
                        return (
                            <tr key={app.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">{customer?.name || 'N/A'}</td>
                                <td className="px-6 py-4">{services.find(s => s.id === app.serviceId)?.name || 'N/A'}</td>
                                <td className="px-6 py-4">{staff.find(s => s.id === app.staffId)?.name || 'N/A'}</td>
                                <td className="px-6 py-4">{new Date(app.dateTime).toLocaleString([], {dateStyle: 'medium', timeStyle: 'short'})}</td>
                                <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(app.status)}`}>{app.status}</span></td>
                                <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                    {app.status === AppointmentStatus.Completed && (
                                        <button onClick={() => handleOpenFollowUp(app)} className="font-medium text-green-600 dark:text-green-500 hover:underline">Follow-up</button>
                                    )}
                                    <button onClick={() => handleOpenModal(app)} className="font-medium text-primary-600 dark:text-primary-500 hover:underline">Edit</button>
                                    <button onClick={() => handleDelete(app.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
      </div>

      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg">
                  <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">{editingAppointment ? 'Edit' : 'Book'} Appointment</h2>
                  <AppointmentForm appointment={editingAppointment} customers={customers} services={services} staff={staff} onSave={handleSave} onCancel={handleCloseModals} />
              </div>
          </div>
      )}

      {isFollowUpOpen && selectedAppointment && (
        <FollowUpModal 
            appointment={selectedAppointment}
            customer={customers.find(c => c.id === selectedAppointment.customerId)!}
            service={services.find(s => s.id === selectedAppointment.serviceId)!}
            licenseInfo={licenseInfo}
            onSetReminder={handleSetReminder}
            onClose={handleCloseModals}
        />
      )}
      
      {isExportOpen && (
        <ExportModal 
            onClose={handleCloseModals}
            onExport={handleExport}
            title="Export Appointments"
        />
      )}
    </div>
  );
};

export default Appointments;