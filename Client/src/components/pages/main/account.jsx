import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import API_ENDPOINT from '../../config/config';
import '../../styles/account.css';

function EyeIcon({ visible }) {
    return visible ? (
        <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        >
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ) : (
        <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        >
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

function Account() {
    const { userId, currentUser, setCurrentUser } = useOutletContext();

    // Profile state (null until user edits, so it automatically reflects fetched currentUser.name)
    const [editedName, setEditedName] = useState(null);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [profileStatus, setProfileStatus] = useState({ type: '', text: '' });

    // Password state
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showCurrentPw, setShowCurrentPw] = useState(false);
    const [showNewPw, setShowNewPw] = useState(false);
    const [showConfirmPw, setShowConfirmPw] = useState(false);
    const [isSavingPassword, setIsSavingPassword] = useState(false);
    const [passwordStatus, setPasswordStatus] = useState({ type: '', text: '' });

    const displayName = editedName ?? currentUser?.name ?? '';

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileStatus({ type: '', text: '' });

        const trimmedName = displayName.trim();
        if (!trimmedName) {
        setProfileStatus({ type: 'error', text: 'Display name cannot be empty.' });
        return;
        }

        if (trimmedName === currentUser?.name) {
        setProfileStatus({ type: 'info', text: 'No changes to save.' });
        return;
        }

        setIsSavingProfile(true);
        try {
        const res = await axios.put(`${API_ENDPOINT}/users/update/${userId}`, {
            name: trimmedName,
        });

        if (res.data.success) {
            setCurrentUser((prev) => ({
            ...prev,
            name: res.data.user.name,
            }));
            setEditedName(null);
            setProfileStatus({
            type: 'success',
            text: 'Display name updated successfully.',
            });
        } else {
            setProfileStatus({
            type: 'error',
            text: res.data.message || 'Unable to update profile.',
            });
        }
        } catch (error) {
        setProfileStatus({
            type: 'error',
            text: error.response?.data?.message || 'Unable to update profile.',
        });
        } finally {
        setIsSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordStatus({ type: '', text: '' });

        if (!currentPassword || !newPassword || !confirmPassword) {
        setPasswordStatus({
            type: 'error',
            text: 'Please fill out all password fields.',
        });
        return;
        }

        if (newPassword.length < 6) {
        setPasswordStatus({
            type: 'error',
            text: 'New password must be at least 6 characters long.',
        });
        return;
        }

        if (newPassword !== confirmPassword) {
        setPasswordStatus({
            type: 'error',
            text: 'New password and confirmation do not match.',
        });
        return;
        }

        setIsSavingPassword(true);
        try {
        const res = await axios.put(`${API_ENDPOINT}/users/${userId}/password`, {
            currentPassword,
            newPassword,
        });

        if (res.data.success) {
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
            setPasswordStatus({
            type: 'success',
            text: 'Password updated successfully.',
            });
        } else {
            setPasswordStatus({
            type: 'error',
            text: res.data.message || 'Unable to update password.',
            });
        }
        } catch (error) {
        setPasswordStatus({
            type: 'error',
            text: error.response?.data?.message || 'Unable to update password.',
        });
        } finally {
        setIsSavingPassword(false);
        }
    };

    return (
        <div className="acc-container">
        <div className="acc-page-header">
            <h1 className="acc-page-title">Account Settings</h1>
            <p className="acc-page-subtitle">
            Manage your profile identity and workspace login password
            </p>
        </div>

        <div className="acc-grid">
            {/* CARD 1: PROFILE INFORMATION */}
            <section className="acc-card">
            <div className="acc-profile-banner">
                <div className="acc-avatar-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="currentColor" width="38" height="38">
                    <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
                </svg>
                </div>
                <div>
                <h2 className="acc-card-title">Profile Information</h2>
                <p className="acc-card-subtitle">
                    Update how your name appears across Shelfly
                </p>
                </div>
            </div>

            <hr className="acc-divider" />

            <form className="acc-form" onSubmit={handleProfileSubmit}>
                <div className="acc-field">
                <label htmlFor="acc-name">Display Name</label>
                <input
                    id="acc-name"
                    type="text"
                    className="acc-input"
                    placeholder="Enter your name"
                    value={displayName}
                    onChange={(e) => setEditedName(e.target.value)}
                    required
                />
                </div>

                <div className="acc-field">
                <label htmlFor="acc-email">Email Address</label>
                <input
                    id="acc-email"
                    type="email"
                    className="acc-input readonly"
                    value={currentUser?.email || ''}
                    readOnly
                    disabled
                />
                <span className="acc-helper-text">
                    Email address is tied to your workspace login and cannot be changed.
                </span>
                </div>

                {profileStatus.text && (
                <div className={`acc-alert ${profileStatus.type}`}>
                    {profileStatus.text}
                </div>
                )}

                <div className="acc-actions">
                <button
                    type="submit"
                    className="acc-btn-primary"
                    disabled={isSavingProfile}
                >
                    {isSavingProfile ? 'Saving...' : 'Save Changes'}
                </button>
                </div>
            </form>
            </section>

            {/* CARD 2: CHANGE PASSWORD */}
            <section className="acc-card">
            <div className="acc-card-header">
                <h2 className="acc-card-title">Change Password</h2>
                <p className="acc-card-subtitle">
                Verify your current password before setting a new one
                </p>
            </div>

            <hr className="acc-divider" />

            <form className="acc-form" onSubmit={handlePasswordSubmit}>
                <div className="acc-field">
                <label htmlFor="acc-current-pw">Current Password</label>
                <div className="acc-pw-wrap">
                    <input
                    id="acc-current-pw"
                    type={showCurrentPw ? 'text' : 'password'}
                    className="acc-input pw"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    />
                    <button
                    type="button"
                    className="acc-pw-toggle"
                    onClick={() => setShowCurrentPw((prev) => !prev)}
                    aria-label={showCurrentPw ? 'Hide current password' : 'Show current password'}
                    >
                    <EyeIcon visible={showCurrentPw} />
                    </button>
                </div>
                </div>

                <div className="acc-field">
                <label htmlFor="acc-new-pw">New Password</label>
                <div className="acc-pw-wrap">
                    <input
                    id="acc-new-pw"
                    type={showNewPw ? 'text' : 'password'}
                    className="acc-input pw"
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={6}
                    required
                    />
                    <button
                    type="button"
                    className="acc-pw-toggle"
                    onClick={() => setShowNewPw((prev) => !prev)}
                    aria-label={showNewPw ? 'Hide new password' : 'Show new password'}
                    >
                    <EyeIcon visible={showNewPw} />
                    </button>
                </div>
                </div>

                <div className="acc-field">
                <label htmlFor="acc-confirm-pw">Confirm New Password</label>
                <div className="acc-pw-wrap">
                    <input
                    id="acc-confirm-pw"
                    type={showConfirmPw ? 'text' : 'password'}
                    className="acc-input pw"
                    placeholder="Re-enter new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    minLength={6}
                    required
                    />
                    <button
                    type="button"
                    className="acc-pw-toggle"
                    onClick={() => setShowConfirmPw((prev) => !prev)}
                    aria-label={showConfirmPw ? 'Hide confirm password' : 'Show confirm password'}
                    >
                    <EyeIcon visible={showConfirmPw} />
                    </button>
                </div>
                </div>

                {passwordStatus.text && (
                <div className={`acc-alert ${passwordStatus.type}`}>
                    {passwordStatus.text}
                </div>
                )}

                <div className="acc-actions">
                <button
                    type="submit"
                    className="acc-btn-primary"
                    disabled={isSavingPassword}
                >
                    {isSavingPassword ? 'Updating...' : 'Update Password'}
                </button>
                </div>
            </form>
            </section>
        </div>
        </div>
    );
}

export default Account;