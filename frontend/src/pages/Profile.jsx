import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import { User, Mail, Phone, MapPin, Lock, Save, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form,    setForm]    = useState({ firstName: user?.firstName||'', lastName: user?.lastName||'', phone: user?.phone||'', address: user?.address||'' });
  const [pwForm,  setPwForm]  = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });
  const [loading, setLoading] = useState(false);
  const [pwLoad,  setPwLoad]  = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data.user);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handlePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match.'); return; }
    if (pwForm.newPassword.length < 8) { toast.error('Password must be at least 8 characters.'); return; }
    setPwLoad(true);
    try {
      await api.put('/users/change-password', { currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password.');
    } finally {
      setPwLoad(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-500 text-sm mt-0.5">Manage your personal information and security</p>
      </div>

      {/* Avatar */}
      <div className="card flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary-400 to-primary-700 flex items-center justify-center text-white text-2xl font-bold shadow-md">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900">{user?.firstName} {user?.lastName}</p>
          <p className="text-gray-500 text-sm">{user?.email}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            Member since {new Date(user?.createdAt).toLocaleDateString('en-IN', { year:'numeric', month:'long' })}
          </p>
        </div>
      </div>

      {/* Profile Form */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <User size={18} className="text-primary-500" /> Personal Information
        </h2>
        <form onSubmit={handleProfile} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">First Name</label>
              <input value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})}
                className="input" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Last Name</label>
              <input value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})}
                className="input" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={user?.email} className="input pl-10 bg-gray-50 cursor-not-allowed" disabled />
            </div>
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed for security reasons.</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
            <div className="relative">
              <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
                className="input pl-10" placeholder="10-digit phone" maxLength={10} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Address</label>
            <div className="relative">
              <MapPin size={15} className="absolute left-3.5 top-3 text-gray-400" />
              <textarea value={form.address} onChange={e => setForm({...form, address: e.target.value})}
                className="input pl-10 resize-none" rows={2} placeholder="Your address" maxLength={200} />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <><Spinner size="sm"/>Saving...</> : <><Save size={16}/>Save Changes</>}
          </button>
        </form>
      </div>

      {/* Password Form */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-5 flex items-center gap-2">
          <Lock size={18} className="text-primary-500" /> Change Password
        </h2>
        <form onSubmit={handlePassword} className="space-y-4">
          {[
            { key:'currentPassword', label:'Current Password' },
            { key:'newPassword',     label:'New Password' },
            { key:'confirmPassword', label:'Confirm New Password' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
              <input type={showPw ? 'text' : 'password'} value={pwForm[key]}
                onChange={e => setPwForm({...pwForm, [key]: e.target.value})}
                className="input" placeholder="••••••••" required />
            </div>
          ))}
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={showPw} onChange={e => setShowPw(e.target.checked)} className="rounded" />
            Show passwords
          </label>
          <button type="submit" disabled={pwLoad} className="btn-primary flex items-center gap-2">
            {pwLoad ? <><Spinner size="sm"/>Changing...</> : <><Shield size={16}/>Change Password</>}
          </button>
        </form>
      </div>
    </div>
  );
}
