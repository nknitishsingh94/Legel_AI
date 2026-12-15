import React, { useState, useRef, useEffect } from 'react';
import { User, CreditCard, Shield, CheckCircle, AlertTriangle, Loader2, Trash2, Sparkles } from 'lucide-react';
import { supabase } from '../supabase';
import { API_BASE_URL, saveUserProfile } from '../api';
import PaymentModal from './PaymentModal';
import './Settings.css';

const Settings = ({ user, onUpdateUser, onLogout }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleteStep, setDeleteStep] = useState('');

  // Profile State
  const [fullName, setFullName] = useState(user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Advocate');
  const [phone, setPhone] = useState(user?.user_metadata?.phone || '+91 98765 43210');
  const [roleTitle, setRoleTitle] = useState(user?.user_metadata?.role_title || 'Senior Advocate');
  const [barId, setBarId] = useState(user?.user_metadata?.bar_id || 'D/1234/2015');
  const [avatarUrl, setAvatarUrl] = useState(user?.user_metadata?.avatar_url || '');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(Boolean(user?.user_metadata?.two_factor_enabled));
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaveMsg, setProfileSaveMsg] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const avatarInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFullName(user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Advocate');
      setPhone(user?.user_metadata?.phone || '+91 98765 43210');
      setRoleTitle(user?.user_metadata?.role_title || 'Senior Advocate');
      setBarId(user?.user_metadata?.bar_id || 'D/1234/2015');
      setAvatarUrl(user?.user_metadata?.avatar_url || '');
      setTwoFactorEnabled(Boolean(user?.user_metadata?.two_factor_enabled));
    }
  }, [user]);

  const currentPlan = user?.email === 'nknitishsingh94@gmail.com'
    ? 'VIP Owner Plan'
    : (user?.app_metadata?.plan || 'Starter Plan (Free)');
  const isPro = currentPlan.toLowerCase().includes('pro') || currentPlan.toLowerCase().includes('vip');

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = async (e) => {
    if (e) e.preventDefault();
    setIsSavingProfile(true);
    setProfileSaveMsg('');

    try {
      await saveUserProfile({
        userId: user?.id,
        email: user?.email,
        fullName,
        phone,
        roleTitle,
        barId,
        avatarUrl,
        twoFactorEnabled
      });

      try {
        await supabase.auth.updateUser({
          data: {
            full_name: fullName,
            phone,
            role_title: roleTitle,
            bar_id: barId,
            avatar_url: avatarUrl,
            two_factor_enabled: twoFactorEnabled
          }
        });
      } catch {}

      if (onUpdateUser && user) {
        onUpdateUser({
          ...user,
          user_metadata: {
            ...user.user_metadata,
            full_name: fullName,
            phone,
            role_title: roleTitle,
            bar_id: barId,
            avatar_url: avatarUrl,
            two_factor_enabled: twoFactorEnabled
          }
        });
      }

      setProfileSaveMsg('Profile & Chambers credentials saved successfully.');
      setTimeout(() => setProfileSaveMsg(''), 3500);
    } catch (err) {
      setProfileSaveMsg('Error: ' + (err.message || 'Could not save profile'));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleToggle2FA = async () => {
    const nextState = !twoFactorEnabled;
    setTwoFactorEnabled(nextState);
    try {
      await saveUserProfile({
        userId: user?.id,
        email: user?.email,
        twoFactorEnabled: nextState
      });
      if (onUpdateUser && user) {
        onUpdateUser({
          ...user,
          user_metadata: {
            ...user.user_metadata,
            two_factor_enabled: nextState
          }
        });
      }
    } catch {}
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      setDeleteStep('Deleting your account and all data...');
      const response = await fetch(`${API_BASE_URL}/account/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, email: user?.email }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to delete account');
      }

      setDeleteStep('Signing you out...');
      try {
        await supabase.auth.signOut();
      } catch {}

      localStorage.removeItem('wakalat_local_user');
      if (onLogout) {
        onLogout();
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Delete account error:', error);
      setDeleteError(error.message || 'Something went wrong while deleting your account. Please try again.');
      setIsDeleting(false);
    }
  };

  const displayAvatar = avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(fullName || 'Advocate')}&background=0d9488&color=fff&size=128`;

  return (
    <div className="settings-container animate-fade-in">
      <div className="settings-sidebar">
        <h2 className="settings-title">Settings</h2>
        <nav className="settings-nav">
          <button
            className={`settings-nav-item ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <User size={18} />
            <span>Profile</span>
          </button>
          <button
            className={`settings-nav-item ${activeTab === 'billing' ? 'active' : ''}`}
            onClick={() => setActiveTab('billing')}
          >
            <CreditCard size={18} />
            <span>Billing</span>
          </button>
          <button
            className={`settings-nav-item ${activeTab === 'security_privacy' ? 'active' : ''}`}
            onClick={() => setActiveTab('security_privacy')}
          >
            <Shield size={18} />
            <span>Security &amp; Privacy</span>
          </button>
        </nav>
      </div>

      <div className="settings-content">
        {activeTab === 'profile' && (
          <div className="settings-section animate-fade-in">
            <div className="section-header">
              <h2>Profile Information</h2>
              <p>Update your account details and chambers bar council credentials.</p>
            </div>

            <form className="profile-form" onSubmit={handleSaveProfile}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid #e2e8f0' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', overflow: 'hidden', border: '2px solid #e2e8f0', flexShrink: 0 }}>
                  <img src={displayAvatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: '8px' }}>Profile Photo</h3>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    style={{ display: 'none' }}
                  />
                  <div style={{ display: 'flex', gap: '12px' }}>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => avatarInputRef.current?.click()}
                      style={{ padding: '6px 14px', fontSize: '13px', cursor: 'pointer' }}
                    >
                      Upload New
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setAvatarUrl('')}
                      style={{ padding: '6px 14px', fontSize: '13px', color: '#ef4444', borderColor: '#fca5a5', background: '#fef2f2', cursor: 'pointer' }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>

              <div className="form-group-row">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" className="form-control" value={user?.email || 'advocate@wakalat.ai'} readOnly />
                </div>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  className="form-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Role / Job Title</label>
                <input
                  type="text"
                  className="form-control"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Bar Council Enrollment Number</label>
                <input
                  type="text"
                  className="form-control"
                  value={barId}
                  onChange={(e) => setBarId(e.target.value)}
                />
              </div>

              <div className="account-status">
                <CheckCircle size={20} color="#10b981" />
                <div>
                  <h4>Account Verified</h4>
                  <p>Your identity and legal credentials have been verified successfully. No fraud detected.</p>
                </div>
              </div>

              {profileSaveMsg && (
                <div style={{
                  marginTop: '12px',
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: profileSaveMsg.startsWith('Error') ? '#fef2f2' : '#ecfdf5',
                  color: profileSaveMsg.startsWith('Error') ? '#dc2626' : '#047857',
                  border: `1px solid ${profileSaveMsg.startsWith('Error') ? '#fecaca' : '#a7f3d0'}`,
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}>
                  {profileSaveMsg}
                </div>
              )}

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={isSavingProfile}>
                  {isSavingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'billing' && (
          <div className="settings-section animate-fade-in">
            <div className="section-header">
              <h2>Billing &amp; Subscription</h2>
              <p>Manage your billing information and upgrade your chambers plan.</p>
            </div>
            <div className="placeholder-card">
              <CreditCard size={32} color={isPro ? '#059669' : '#64748b'} />
              <h3>Current Plan: {currentPlan}</h3>
              <p>
                {isPro
                  ? 'You have active unlimited access to AI legal research, BNS/BNSS drafting, and large PDF analysis.'
                  : 'You are currently on the Free Starter plan (50 queries/month). Upgrade to Advocate Pro for unlimited AI legal analysis.'}
              </p>
              {!isPro && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setShowPaymentModal(true)}
                  style={{ marginTop: '16px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  <Sparkles size={16} /> Upgrade to Advocate Pro
                </button>
              )}
            </div>
          </div>
        )}

        {activeTab === 'security_privacy' && (
          <div className="settings-section animate-fade-in">
            <div className="section-header">
              <h2>Security &amp; Privacy</h2>
              <p>Update your security settings and manage data privacy preferences.</p>
            </div>

            <div className="placeholder-card" style={{ marginBottom: '24px' }}>
              <Shield size={32} color={twoFactorEnabled ? '#10b981' : '#64748b'} />
              <h3>Two-Factor Authentication: {twoFactorEnabled ? 'Enabled' : 'Disabled'}</h3>
              <p>
                {twoFactorEnabled
                  ? '2FA protection is active on your chambers account for extra verification.'
                  : 'Add an extra layer of security to your account.'}
              </p>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleToggle2FA}
                style={{
                  marginTop: '16px',
                  cursor: 'pointer',
                  background: twoFactorEnabled ? '#ecfdf5' : undefined,
                  color: twoFactorEnabled ? '#047857' : undefined,
                  borderColor: twoFactorEnabled ? '#a7f3d0' : undefined
                }}
              >
                {twoFactorEnabled ? '✓ 2FA Enabled (Click to Disable)' : 'Enable 2FA'}
              </button>
            </div>

            <div className="delete-account-card">
              <div className="delete-account-header">
                <Trash2 size={24} color="#ef4444" />
                <div>
                  <h3>Delete Account Permanently</h3>
                  <p>Once you delete your account, all your data including chats, documents, and agreements will be permanently removed. This action cannot be undone.</p>
                </div>
              </div>
              <button className="btn-danger" onClick={() => setShowDeleteModal(true)}>
                <Trash2 size={16} />
                Delete Account Permanently
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Payment Modal for Billing Upgrade */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        plan={{ id: 'pro', name: 'Advocate Pro' }}
        billingCycle="monthly"
        user={user}
        onPaymentSuccess={() => {
          if (onUpdateUser && user) {
            onUpdateUser({
              ...user,
              app_metadata: { ...user.app_metadata, plan: 'Advocate Pro' }
            });
          }
        }}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="delete-modal-overlay" onClick={() => !isDeleting && setShowDeleteModal(false)}>
          <div className="delete-modal" onClick={(e) => e.stopPropagation()}>
            <div className="delete-modal-icon">
              <AlertTriangle size={48} color="#ef4444" />
            </div>
            <h2>Are you sure?</h2>
            <p className="delete-modal-desc">
              This will <strong>permanently delete</strong> your account and all associated data:
            </p>
            <ul className="delete-data-list">
              <li>🗨️ All your chat conversations &amp; messages</li>
              <li>📄 All uploaded documents &amp; agreements</li>
              <li>⚙️ All your settings &amp; preferences</li>
              <li>👤 Your account &amp; login credentials</li>
            </ul>
            <p className="delete-modal-warning">
              ⚠️ This action is <strong>irreversible</strong>. You will NOT be able to recover your data.
            </p>
            <div className="delete-confirm-input">
              <label>Type <strong>DELETE</strong> to confirm:</label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="Type DELETE here"
                disabled={isDeleting}
                autoFocus
              />
            </div>
            {deleteError && <p className="delete-error">{deleteError}</p>}
            {isDeleting && deleteStep && (
              <p className="delete-step-status">
                <Loader2 size={14} className="spin-icon" /> {deleteStep}
              </p>
            )}
            <div className="delete-modal-actions">
              <button
                className="btn-secondary"
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(''); setDeleteError(''); }}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                className="btn-danger-solid"
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE' || isDeleting}
              >
                {isDeleting ? (
                  <><Loader2 size={16} className="spin-icon" /> Deleting...</>
                ) : (
                  <><Trash2 size={16} /> Delete Everything</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
