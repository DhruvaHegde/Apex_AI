import { useState, useEffect } from 'react';
import { 
  User as UserIcon, Mail, Phone, School, BookOpen, 
  Building2, Calendar, ShieldCheck, Lock, Edit3, 
  Save, X, CheckCircle2, AlertCircle, Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';

export default function Profile() {
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Profile Form state
  const [formData, setFormData] = useState({
    name: '',
    mobile_number: '',
    profile_photo: '',
    institution: '',
    education_level: 'Undergraduate',
    course: '',
    department: '',
    current_year: ''
  });

  // Password Change state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passData, setPassData] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [passSaving, setPassSaving] = useState(false);
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        mobile_number: user.mobile_number || '',
        profile_photo: user.profile_photo || '',
        institution: user.institution || '',
        education_level: user.education_level || 'Undergraduate',
        course: user.course || '',
        department: user.department || '',
        current_year: user.current_year || ''
      });
    }
  }, [user]);

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name || '',
        mobile_number: user.mobile_number || '',
        profile_photo: user.profile_photo || '',
        institution: user.institution || '',
        education_level: user.education_level || 'Undergraduate',
        course: user.course || '',
        department: user.department || '',
        current_year: user.current_year || ''
      });
    }
    setIsEditing(false);
    setError(null);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      await apiClient.put('/auth/profile', formData);
      await refreshUser();
      setMessage('Profile updated successfully!');
      setIsEditing(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassErr(null);
    setPassMsg(null);

    if (passData.new_password !== passData.confirm_password) {
      setPassErr('New passwords do not match.');
      return;
    }
    if (passData.new_password.length < 6) {
      setPassErr('New password must be at least 6 characters long.');
      return;
    }

    setPassSaving(true);
    try {
      await apiClient.post('/auth/change-password', {
        current_password: passData.current_password,
        new_password: passData.new_password
      });
      setPassMsg('Password changed successfully!');
      setPassData({ current_password: '', new_password: '', confirm_password: '' });
      setTimeout(() => {
        setShowPasswordModal(false);
        setPassMsg(null);
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setPassErr(err.message || 'Failed to change password.');
    } finally {
      setPassSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="py-20 flex justify-center items-center text-blue-500">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
  const joinedDate = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Unknown';

  return (
    <div className="max-w-[840px] mx-auto w-full flex flex-col space-y-6 md:space-y-8 animate-in fade-in pb-16">
      
      {/* Header Banner & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
        <div>
          <h1 className="text-[24px] md:text-[28px] font-bold text-gray-900 dark:text-[#F8FAFC] tracking-tight">
            Account Profile
          </h1>
          <p className="text-[13px] md:text-[14px] text-gray-500 dark:text-[#94A3B8] mt-1 font-medium">
            Manage your personal details, academic background, and account security
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white px-5 py-2.5 rounded-xl text-[13px] font-semibold transition-all shadow-sm self-start sm:self-auto cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        ) : (
          <div className="flex items-center space-x-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="flex items-center space-x-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-[#101F33] dark:hover:bg-[#182C48] text-gray-700 dark:text-[#94A3B8] px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-colors disabled:opacity-50 cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={saving}
              className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white px-5 py-2.5 rounded-xl text-[13px] font-semibold transition-colors shadow-sm disabled:opacity-70 cursor-pointer"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </div>

      {/* Alert Banners */}
      {message && (
        <div className="flex items-center space-x-3 p-4 bg-emerald-50 dark:bg-[#10B981]/10 border border-emerald-200 dark:border-[#10B981]/20 text-emerald-700 dark:text-[#10B981] rounded-2xl text-[13px] font-medium shadow-xs">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="flex items-center space-x-3 p-4 bg-red-50 dark:bg-[#EF4444]/10 border border-red-200 dark:border-[#EF4444]/20 text-red-600 dark:text-[#EF4444] rounded-2xl text-[13px] font-medium shadow-xs">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Profile Info Card */}
      <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[20px] p-6 md:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-gray-100 dark:border-[#1B3048]">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center font-bold text-3xl shadow-md border-2 border-white dark:border-[#0D1B2D]">
            {userInitial}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-[20px] font-bold text-gray-900 dark:text-[#F8FAFC]">
              {user?.name || 'Apex AI User'}
            </h2>
            <p className="text-[14px] text-gray-500 dark:text-[#94A3B8] mt-0.5">
              {user?.email}
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 dark:bg-[#3B82F6]/10 text-blue-600 dark:text-[#3B82F6]">
                Offline Learning Active
              </span>
              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-gray-100 dark:bg-[#101F33] text-gray-600 dark:text-[#94A3B8]">
                {user?.education_level || 'Student'}
              </span>
            </div>
          </div>
        </div>

        {/* Form / Details View */}
        <form onSubmit={handleSaveProfile} className="mt-8 space-y-8">
          
          {/* Section 1: Personal Details */}
          <div>
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-[#3B82F6]/10 text-blue-600 dark:text-[#3B82F6] flex items-center justify-center">
                <UserIcon className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-semibold text-gray-900 dark:text-[#F8FAFC]">
                Personal Information
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl px-3.5 py-2.5 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="Enter your name"
                  />
                ) : (
                  <div className="p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-900 dark:text-[#F8FAFC] font-medium border border-gray-100 dark:border-[#1B3048]">
                    {user?.name || <span className="text-gray-400 italic">Not specified</span>}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Email Address <span className="text-[11px] font-normal text-gray-400">(Read-only)</span>
                </label>
                <div className="flex items-center p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-500 dark:text-[#64748B] border border-gray-100 dark:border-[#1B3048]">
                  <Mail className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                  <span className="truncate font-mono text-[13px]">{user?.email}</span>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Mobile Number (with country code)
                </label>
                {isEditing ? (
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.mobile_number}
                      onChange={(e) => setFormData({ ...formData, mobile_number: e.target.value })}
                      className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl pl-10 pr-3.5 py-2.5 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="+91 9876543210"
                    />
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-900 dark:text-[#F8FAFC] border border-gray-100 dark:border-[#1B3048] flex items-center">
                    <Phone className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                    <span>{user?.mobile_number || <span className="text-gray-400 italic">No mobile number added</span>}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Education Details */}
          <div className="pt-4 border-t border-gray-100 dark:border-[#1B3048]">
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-[#10B981]/10 text-emerald-600 dark:text-[#10B981] flex items-center justify-center">
                <School className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-semibold text-gray-900 dark:text-[#F8FAFC]">
                Academic & Educational Details
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  School / College / Institution Name
                </label>
                {isEditing ? (
                  <div className="relative">
                    <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.institution}
                      onChange={(e) => setFormData({ ...formData, institution: e.target.value })}
                      className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl pl-10 pr-3.5 py-2.5 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="e.g. National Institute of Technology"
                    />
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-900 dark:text-[#F8FAFC] border border-gray-100 dark:border-[#1B3048] flex items-center">
                    <Building2 className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                    <span>{user?.institution || <span className="text-gray-400 italic">No institution specified</span>}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Education Level
                </label>
                {isEditing ? (
                  <select
                    value={formData.education_level}
                    onChange={(e) => setFormData({ ...formData, education_level: e.target.value })}
                    className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl px-3.5 py-2.5 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="School">School</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Other">Other</option>
                  </select>
                ) : (
                  <div className="p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-900 dark:text-[#F8FAFC] border border-gray-100 dark:border-[#1B3048]">
                    {user?.education_level || <span className="text-gray-400 italic">Not selected</span>}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Course / Degree
                </label>
                {isEditing ? (
                  <div className="relative">
                    <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.course}
                      onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                      className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl pl-10 pr-3.5 py-2.5 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500 transition-colors"
                      placeholder="e.g. B.Tech, B.Sc, Class 12"
                    />
                  </div>
                ) : (
                  <div className="p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-900 dark:text-[#F8FAFC] border border-gray-100 dark:border-[#1B3048] flex items-center">
                    <BookOpen className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                    <span>{user?.course || <span className="text-gray-400 italic">No course specified</span>}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Department / Branch
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl px-3.5 py-2.5 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="e.g. Computer Science, Science"
                  />
                ) : (
                  <div className="p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-900 dark:text-[#F8FAFC] border border-gray-100 dark:border-[#1B3048]">
                    {user?.department || <span className="text-gray-400 italic">No department specified</span>}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Current Year / Class
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.current_year}
                    onChange={(e) => setFormData({ ...formData, current_year: e.target.value })}
                    className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl px-3.5 py-2.5 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500 transition-colors"
                    placeholder="e.g. 3rd Year, 12th Grade"
                  />
                ) : (
                  <div className="p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-900 dark:text-[#F8FAFC] border border-gray-100 dark:border-[#1B3048]">
                    {user?.current_year || <span className="text-gray-400 italic">Not specified</span>}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Account & Security Information */}
          <div className="pt-4 border-t border-gray-100 dark:border-[#1B3048]">
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="w-7 h-7 rounded-lg bg-purple-50 dark:bg-[#7C3AED]/10 text-purple-600 dark:text-[#7C3AED] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-[16px] font-semibold text-gray-900 dark:text-[#F8FAFC]">
                Account Security & Credentials
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Account Created
                </label>
                <div className="flex items-center p-3 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl text-[14px] text-gray-700 dark:text-[#94A3B8] border border-gray-100 dark:border-[#1B3048]">
                  <Calendar className="w-4 h-4 mr-2 text-gray-400 shrink-0" />
                  <span>{joinedDate}</span>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1.5">
                  Password
                </label>
                <div className="flex items-center justify-between p-2.5 bg-gray-50/70 dark:bg-[#101F33]/50 rounded-xl border border-gray-100 dark:border-[#1B3048]">
                  <span className="text-[13px] text-gray-600 dark:text-[#94A3B8] ml-1">••••••••••••</span>
                  <button
                    type="button"
                    onClick={() => setShowPasswordModal(true)}
                    className="flex items-center space-x-1.5 bg-white dark:bg-[#182C48] border border-gray-200 dark:border-[#1B3048] hover:border-gray-300 dark:hover:border-blue-500 text-gray-700 dark:text-[#F8FAFC] px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors shadow-xs cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Change Password</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

        </form>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-[#0D1B2D] border border-gray-200 dark:border-[#1B3048] rounded-[24px] max-w-[420px] w-full p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-[#1B3048]">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-[#3B82F6]/10 text-blue-600 dark:text-[#3B82F6] flex items-center justify-center">
                  <Lock className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-[16px] text-gray-900 dark:text-[#F8FAFC]">
                  Change Password
                </h3>
              </div>
              <button
                type="button"
                onClick={() => { setShowPasswordModal(false); setPassErr(null); setPassMsg(null); }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-[#F8FAFC] p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {passMsg && (
              <div className="mt-4 p-3 bg-emerald-50 dark:bg-[#10B981]/10 border border-emerald-200 text-emerald-700 dark:text-[#10B981] rounded-xl text-[12px] font-medium">
                {passMsg}
              </div>
            )}
            {passErr && (
              <div className="mt-4 p-3 bg-red-50 dark:bg-[#EF4444]/10 border border-red-200 text-red-600 dark:text-[#EF4444] rounded-xl text-[12px] font-medium">
                {passErr}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passData.current_password}
                  onChange={(e) => setPassData({ ...passData, current_password: e.target.value })}
                  className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl px-3.5 py-2 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500"
                  placeholder="Enter current password"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={passData.new_password}
                  onChange={(e) => setPassData({ ...passData, new_password: e.target.value })}
                  className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl px-3.5 py-2 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500"
                  placeholder="Minimum 6 characters"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-700 dark:text-[#94A3B8] mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={passData.confirm_password}
                  onChange={(e) => setPassData({ ...passData, confirm_password: e.target.value })}
                  className="w-full bg-white dark:bg-[#101F33] border border-gray-200 dark:border-[#1B3048] rounded-xl px-3.5 py-2 text-[14px] text-gray-900 dark:text-[#F8FAFC] focus:outline-none focus:border-blue-500"
                  placeholder="Repeat new password"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-xl text-[13px] font-medium text-gray-600 dark:text-[#94A3B8] hover:bg-gray-100 dark:hover:bg-[#101F33]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passSaving}
                  className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 dark:bg-[#2563EB] dark:hover:bg-[#3B82F6] text-white px-5 py-2 rounded-xl text-[13px] font-semibold transition-colors disabled:opacity-50"
                >
                  {passSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Update Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
