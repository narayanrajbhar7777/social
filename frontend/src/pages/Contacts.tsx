import React, { useEffect, useState, useMemo } from 'react';
import api from '../services/api';
import { Contact } from '../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { useTheme } from '../context/ThemeContext';
import { toast } from 'react-toastify';
import { Users, Upload, Plus, Edit2, Trash2, FileSpreadsheet, X } from 'lucide-react';

export const Contacts: React.FC = () => {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState<string>('All');
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    countryCode: '+1',
    group: 'General',
    status: 'Active' as 'Active' | 'Inactive',
    remarks: ''
  });

  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      const res = await api.get('/contacts');
      setContacts(res.data);
    } catch (err) {
      toast.error('Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  };

  const groups = useMemo(() => {
    const list = Array.from(new Set(contacts.map(c => c.group)));
    return ['All', ...list];
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    if (selectedGroup === 'All') return contacts;
    return contacts.filter(c => c.group === selectedGroup);
  }, [contacts, selectedGroup]);

  const handleOpenAdd = () => {
    setEditingContact(null);
    setFormData({
      name: '',
      email: '',
      mobileNumber: '',
      countryCode: '+1',
      group: 'General',
      status: 'Active',
      remarks: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (contact: Contact) => {
    setEditingContact(contact);
    setFormData({
      name: contact.name,
      email: contact.email,
      mobileNumber: contact.mobileNumber,
      countryCode: contact.countryCode || '+1',
      group: contact.group || 'General',
      status: contact.status,
      remarks: contact.remarks || ''
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingContact) {
        await api.put(`/contacts/${editingContact.id}`, formData);
        toast.success('Contact updated successfully');
      } else {
        await api.post('/contacts', formData);
        toast.success('Contact added successfully');
      }
      setShowModal(false);
      fetchContacts();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this contact?')) return;
    try {
      await api.delete(`/contacts/${id}`);
      toast.success('Contact deleted');
      fetchContacts();
    } catch (err) {
      toast.error('Failed to delete contact');
    }
  };

  const handleBulkDelete = async (selected: Contact[]) => {
    if (!window.confirm(`Delete ${selected.length} selected contacts?`)) return;
    try {
      const ids = selected.map(c => c.id);
      await api.post('/contacts/bulk-delete', { ids });
      toast.success(`Deleted ${ids.length} contacts`);
      fetchContacts();
    } catch (err) {
      toast.error('Bulk deletion failed');
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) {
      toast.warn('Please select a CSV or Excel file');
      return;
    }

    const data = new FormData();
    data.append('file', uploadFile);
    setImporting(true);

    try {
      const res = await api.post('/contacts/import', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(res.data.message || 'Imported contacts successfully');
      setShowImportModal(false);
      setUploadFile(null);
      fetchContacts();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to import file');
    } finally {
      setImporting(false);
    }
  };

  const columns = useMemo<ColumnDef<Contact>[]>(() => [
    {
      id: 'select',
      header: ({ table }) => (
        <input
          type="checkbox"
          checked={table.getIsAllPageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
          className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
        />
      ),
      cell: ({ row }) => (
        <input
          type="checkbox"
          checked={row.getIsSelected()}
          onChange={row.getToggleSelectedHandler()}
          className="rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
        />
      ),
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: info => <span className="font-semibold text-white">{info.getValue<string>()}</span>
    },
    {
      accessorKey: 'email',
      header: 'Email',
    },
    {
      accessorKey: 'mobileNumber',
      header: 'Mobile',
      cell: info => `${info.row.original.countryCode || '+1'} ${info.getValue<string>()}`
    },
    {
      accessorKey: 'group',
      header: 'Group',
      cell: info => (
        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
          {info.getValue<string>()}
        </span>
      )
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: info => (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
          info.getValue<string>() === 'Active' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'
        }`}>
          {info.getValue<string>()}
        </span>
      )
    },
    {
      accessorKey: 'remarks',
      header: 'Remarks',
      cell: info => <span className="opacity-80 font-medium">{info.getValue<string>() || '-'}</span>
    },
    {
      accessorKey: 'createdAt',
      header: 'Created Date',
      cell: info => new Date(info.getValue<string>()).toLocaleDateString()
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenEdit(row.original)}
            className="p-1 rounded-lg hover:bg-slate-700/50 text-indigo-400"
            title="Edit Contact"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(row.original.id)}
            className="p-1 rounded-lg hover:bg-slate-700/50 text-rose-400"
            title="Delete Contact"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )
    }
  ], []);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Contact Management</h1>
          <p className="text-xs opacity-75 mt-1">Manage single and bulk audience contacts, import/export CSV and Excel</p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-700 hover:bg-slate-800 flex items-center space-x-2 shadow-sm"
          >
            <Upload className="w-4 h-4 text-amber-400" />
            <span>Import CSV / Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${themeClasses.accent} flex items-center space-x-1.5 shadow-md`}
          >
            <Plus className="w-4 h-4" />
            <span>Add Contact</span>
          </button>
        </div>
      </div>

      {/* Group Filter Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-1">
        <span className="text-xs font-bold uppercase opacity-60 mr-2">Filter Group:</span>
        {groups.map(grp => (
          <button
            key={grp}
            onClick={() => setSelectedGroup(grp)}
            className={`px-3 py-1 rounded-xl text-xs font-semibold border transition-all ${
              selectedGroup === grp
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                : 'border-slate-700 hover:border-slate-600 bg-slate-800/40 text-slate-300'
            }`}
          >
            {grp}
          </button>
        ))}
      </div>

      {/* Main Data Table */}
      <DataTable
        title="Contacts Directory"
        columns={columns}
        data={filteredContacts}
        onBulkDelete={handleBulkDelete}
        onAddClick={handleOpenAdd}
        addLabel="Contact"
      />

      {/* Add / Edit Contact Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-11/12 lg:w-4/5 rounded-2xl p-6 border ${themeClasses.card} shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <h3 className="font-bold text-lg">{editingContact ? 'Edit Contact' : 'Add New Contact'}</h3>
              <button onClick={() => setShowModal(false)} className="p-1 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5 opacity-70" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="John Doe"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="john@example.com"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Country Code</label>
                  <input
                    type="text"
                    value={formData.countryCode}
                    onChange={e => setFormData({ ...formData, countryCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="+1"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Mobile Number</label>
                  <input
                    type="text"
                    value={formData.mobileNumber}
                    onChange={e => setFormData({ ...formData, mobileNumber: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="9876543210"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Group Tag</label>
                  <input
                    type="text"
                    value={formData.group}
                    onChange={e => setFormData({ ...formData, group: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="VIP Clients"
                  />
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold uppercase opacity-75 mb-1">Remarks</label>
                  <input
                    type="text"
                    value={formData.remarks}
                    onChange={e => setFormData({ ...formData, remarks: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 focus:outline-none focus:border-indigo-500"
                    placeholder="Optional note"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-700/50">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 rounded-xl font-semibold ${themeClasses.accent}`}
                >
                  Save Contact
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Import CSV/Excel Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className={`w-11/12 lg:w-2/3 rounded-2xl p-6 border ${themeClasses.card} shadow-2xl space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-700/50 pb-3">
              <div className="flex items-center space-x-2">
                <FileSpreadsheet className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-lg">Bulk Import Contacts</h3>
              </div>
              <button onClick={() => setShowImportModal(false)} className="p-1 rounded-lg hover:bg-slate-800">
                <X className="w-5 h-5 opacity-70" />
              </button>
            </div>

            <form onSubmit={handleImport} className="space-y-4 text-xs">
              <p className="opacity-80">
                Upload a <strong>CSV</strong> or <strong>Excel (.xlsx)</strong> file containing contact columns: Name, Email, Mobile, CountryCode, Group, Remarks.
              </p>

              <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-6 text-center space-y-2 bg-slate-900/40">
                <Upload className="w-8 h-8 mx-auto text-indigo-400 opacity-80" />
                <input
                  type="file"
                  accept=".csv, .xlsx, .xls"
                  onChange={e => setUploadFile(e.target.files ? e.target.files[0] : null)}
                  className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={importing}
                  className={`px-5 py-2 rounded-xl font-semibold ${themeClasses.accent} disabled:opacity-50`}
                >
                  {importing ? 'Processing Import...' : 'Import Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
