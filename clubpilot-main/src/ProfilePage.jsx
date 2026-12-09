import React, { useState, useEffect } from 'react';
import './ProfilePage.css';
import { useTheme } from './ThemeContext';

function ProfilePage({ role, username, goToLanding }) {
  const { darkMode, setDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [activeSettingTab, setActiveSettingTab] = useState(null); 
  const [activeModal, setActiveModal] = useState(null); 

  const [emailAlerts, setEmailAlerts] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);

  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [popup, setPopup] = useState({ isOpen: false, title: '', message: '', type: 'success' });

  const currentRole = (role || 'user').toLowerCase();
  const currentUsername = username || currentRole;
  const currentUserId = sessionStorage.getItem('userId');

  const [userData, setUserData] = useState({
    name: currentUsername,
    email: '',
    role: currentRole,
    bio: '',
    phone: '',
    location: 'New Delhi, India',
    profile_pic: '', 
    eventsAttended: currentRole === 'admin' ? 24 : currentRole === 'leader' ? 18 : 7,
    eventsOrganized: currentRole === 'admin' ? 12 : currentRole === 'leader' ? 8 : 0,
    memberSince: 'Jan 2024',
  });

  useEffect(() => {
    if (!role) {
      goToLanding();
      return;
    }

    const fetchUserData = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/users/${currentUserId}`);
        if (res.ok) {
          const data = await res.json();
          setUserData(prev => ({
            ...prev,
            name: data.username || currentUsername,
            email: data.email || '',
            phone: data.phone || '',
            bio: data.bio || '',
            location: data.location || 'New Delhi, India',
            profile_pic: data.profile_pic || '',
            role: data.role || currentRole
          }));

          if (data.profile_pic) sessionStorage.setItem('profilePic', data.profile_pic);
          else sessionStorage.removeItem('profilePic');
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
      }
    };
    if (currentUserId) fetchUserData();
  }, [role, currentUserId, goToLanding, currentUsername, currentRole]);

  if (!role) return null;

  const handleChange = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
  };

  const showPopup = (title, message, type = 'success') => {
    setPopup({ isOpen: true, title, message, type });
  };

  const handleSaveProfile = async () => {
    try {
      await fetch(`http://localhost:5000/api/users/${currentUserId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: userData.email,
          phone: userData.phone,
          bio: userData.bio,
          location: userData.location,
          profile_pic: userData.profile_pic
        })
      });
      
      if(userData.profile_pic) sessionStorage.setItem('profilePic', userData.profile_pic);
      else sessionStorage.removeItem('profilePic');

      setActiveModal(null);
      showPopup('Success', 'Profile Updated Successfully!', 'success'); 
    } catch (err) {
      console.error("Error saving profile:", err);
      showPopup('Error', 'Failed to update profile.', 'error');
    }
  };

  const handleChangePassword = async () => {
    if (passwords.newPass !== passwords.confirm) {
      showPopup('Error', "New passwords don't match!", 'error');
      return;
    }
    try {
      const res = await fetch(`http://localhost:5000/api/users/${currentUserId}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.newPass })
      });
      const data = await res.json();
      if (!res.ok) {
        showPopup('Error', data.error || "Failed to change password", 'error');
        return;
      }
      setActiveModal(null);
      setPasswords({ current: '', newPass: '', confirm: '' });
      showPopup('Success', 'Password updated successfully!', 'success');
    } catch (err) {
      console.error("Error changing password:", err);
      showPopup('Error', 'Server error occurred.', 'error');
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    setActiveModal(null);
    goToLanding();
  };

  return (
    <div className={`profile-page ${darkMode ? 'dark-mode' : ''}`}>
      <div className="profile-container">
        
        <div className="profile-header-top">
          <div className="profile-avatar" style={{ overflow: 'hidden' }}>
            {userData.profile_pic && userData.profile_pic.trim() !== '' ? (
              <img 
                src={userData.profile_pic} 
                alt="Profile" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => { e.target.style.display = 'none'; }} 
              />
            ) : (
              <span>{userData.name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="profile-header-info">
            <h2>{userData.name}</h2>
            <p>
              <span className="role-badge">{userData.role.toUpperCase()}</span>
              <span className="profile-location">
                <i className="fa-solid fa-location-dot"></i> {userData.location}
              </span>
            </p>
          </div>
          <button className="btn-back" onClick={goToLanding}>
            <i className="fa-solid fa-arrow-left"></i> Back
          </button>
        </div>

        <div className="profile-stats">
          <div className="stat-item">
            <div className="stat-icon-wrap"><i className="fa-solid fa-calendar-check"></i></div>
            <span className="stat-number">{userData.eventsAttended}</span>
            <span className="stat-label">Events Attended</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <div className="stat-icon-wrap"><i className="fa-solid fa-calendar-plus"></i></div>
            <span className="stat-number">{userData.eventsOrganized}</span>
            <span className="stat-label">Events Organized</span>
          </div>
          <div className="stat-divider"></div>
          <div className="stat-item">
            <div className="stat-icon-wrap"><i className="fa-solid fa-clock"></i></div>
            <span className="stat-number">{userData.memberSince}</span>
            <span className="stat-label">Member Since</span>
          </div>
        </div>

        <div className="profile-layout">
          <div className="profile-sidebar">
            <button className={`sidebar-tab ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => { setActiveTab('profile'); setActiveSettingTab(null); }}>
              <i className="fa-regular fa-user"></i> Profile
            </button>
            <button className={`sidebar-tab ${activeTab === 'settings' ? 'active' : ''}`} onClick={() => { setActiveTab('settings'); setActiveSettingTab(null); }}>
              <i className="fa-solid fa-gear"></i> Settings
            </button>
            <button className={`sidebar-tab ${activeTab === 'activity' ? 'active' : ''}`} onClick={() => { setActiveTab('activity'); setActiveSettingTab(null); }}>
              <i className="fa-regular fa-clock"></i> Activity
            </button>
          </div>

          <div className="profile-content">
            {activeTab === 'profile' && (
              <div className="profile-info">
                <div className="profile-edit-btn-wrapper">
                  <button className="btn-edit-profile" onClick={() => setActiveModal('edit')}>
                    <i className="fa-solid fa-pen"></i> Edit Profile
                  </button>
                </div>
                <div className="info-item"><label>Full Name</label><p>{userData.name}</p></div>
                <div className="info-item"><label>Email</label><p>{userData.email}</p></div>
                <div className="info-item"><label>Bio</label><p>{userData.bio}</p></div>
                <div className="info-item"><label>Location</label><p><i className="fa-solid fa-location-dot"></i> {userData.location}</p></div>
                <div className="info-item"><label>Phone</label><p><i className="fa-solid fa-phone"></i> {userData.phone || 'Not provided'}</p></div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="settings-section">
                {!activeSettingTab && (
                  <div className="settings-menu-list">
                    <div className="setting-item clickable" onClick={() => setActiveSettingTab('account')}>
                      <div className="setting-icon"><i className="fa-solid fa-user"></i></div>
                      <div className="setting-content"><h4>Account</h4><p>Theme, language, and personal info</p></div>
                      <i className="fa-solid fa-chevron-right setting-arrow"></i>
                    </div>
                    <div className="setting-item clickable" onClick={() => setActiveSettingTab('notifications')}>
                      <div className="setting-icon"><i className="fa-solid fa-bell"></i></div>
                      <div className="setting-content"><h4>Notifications</h4><p>Email and push alerts</p></div>
                      <i className="fa-solid fa-chevron-right setting-arrow"></i>
                    </div>
                    <div className="setting-item clickable" onClick={() => setActiveSettingTab('privacy')}>
                      <div className="setting-icon"><i className="fa-solid fa-shield"></i></div>
                      <div className="setting-content"><h4>Privacy & Safety</h4><p>Profile visibility</p></div>
                      <i className="fa-solid fa-chevron-right setting-arrow"></i>
                    </div>
                    <div className="setting-item clickable" onClick={() => setActiveSettingTab('security')}>
                      <div className="setting-icon"><i className="fa-solid fa-lock"></i></div>
                      <div className="setting-content"><h4>Security</h4><p>Password and logout</p></div>
                      <i className="fa-solid fa-chevron-right setting-arrow"></i>
                    </div>
                  </div>
                )}

                {activeSettingTab === 'account' && (
                  <div className="sub-setting-view">
                    <button className="btn-sub-back" onClick={() => setActiveSettingTab(null)}>
                      <i className="fa-solid fa-arrow-left"></i> Back to Settings
                    </button>
                    <h3>Account Settings</h3>
                    <div className="account-info-list">
                      <div className="account-info-row"><span className="info-label">Display Name</span><span className="info-value">{userData.name}</span></div>
                      <div className="account-info-row"><span className="info-label">Email Address</span><span className="info-value">{userData.email}</span></div>
                      <div className="account-info-row"><span className="info-label">Account Type</span><span className="info-value">{userData.role}</span></div>
                    </div>
                    <div className="divider-line"></div>
                    <div className="setting-item">
                      <div className="setting-icon"><i className="fa-solid fa-moon"></i></div>
                      <div className="setting-content"><h4>Dark Mode</h4><p>Toggle dark mode theme</p></div>
                      <div className="setting-toggle">
                        <label className="toggle-switch">
                          <input type="checkbox" checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingTab === 'notifications' && (
                  <div className="sub-setting-view">
                    <button className="btn-sub-back" onClick={() => setActiveSettingTab(null)}>
                      <i className="fa-solid fa-arrow-left"></i> Back to Settings
                    </button>
                    <h3>Notifications</h3>
                    <div className="setting-item">
                      <div className="setting-icon"><i className="fa-solid fa-envelope"></i></div>
                      <div className="setting-content"><h4>Email Alerts</h4><p>Get notified about new events via email</p></div>
                      <div className="setting-toggle">
                        <label className="toggle-switch">
                          <input type="checkbox" checked={emailAlerts} onChange={() => setEmailAlerts(!emailAlerts)} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                    <div className="setting-item">
                      <div className="setting-icon"><i className="fa-solid fa-mobile-screen"></i></div>
                      <div className="setting-content"><h4>Push Notifications</h4><p>Get push alerts on your device</p></div>
                      <div className="setting-toggle">
                        <label className="toggle-switch">
                          <input type="checkbox" checked={pushNotifs} onChange={() => setPushNotifs(!pushNotifs)} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingTab === 'privacy' && (
                  <div className="sub-setting-view">
                    <button className="btn-sub-back" onClick={() => setActiveSettingTab(null)}>
                      <i className="fa-solid fa-arrow-left"></i> Back to Settings
                    </button>
                    <h3>Privacy & Safety</h3>
                    <div className="setting-item">
                      <div className="setting-icon"><i className="fa-solid fa-eye-slash"></i></div>
                      <div className="setting-content"><h4>Private Profile</h4><p>Only approved people can see your details</p></div>
                      <div className="setting-toggle">
                        <label className="toggle-switch">
                          <input type="checkbox" checked={isPrivate} onChange={() => setIsPrivate(!isPrivate)} />
                          <span className="toggle-slider"></span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}

                {activeSettingTab === 'security' && (
                  <div className="sub-setting-view">
                    <button className="btn-sub-back" onClick={() => setActiveSettingTab(null)}>
                      <i className="fa-solid fa-arrow-left"></i> Back to Settings
                    </button>
                    <h3>Security</h3>
                    <div className="setting-item">
                      <div className="setting-icon"><i className="fa-solid fa-key"></i></div>
                      <div className="setting-content"><h4>Change Password</h4><p>Update your account password</p></div>
                      <button className="setting-btn" onClick={() => setActiveModal('password')}>Update</button>
                    </div>
                    <div className="setting-item logout-setting-item">
                      <div className="setting-icon logout-icon"><i className="fa-solid fa-right-from-bracket"></i></div>
                      <div className="setting-content"><h4 className="logout-text">Logout</h4><p>Sign out of your account</p></div>
                      <button className="setting-btn logout-btn" onClick={() => setActiveModal('logout')}>Logout</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="activity-section">
                <div className="activity-item">
                  <div className="activity-icon"><i className="fa-solid fa-calendar-check"></i></div>
                  <div className="activity-content"><h4>Joined Tech Meetup 2026</h4><p>2 days ago</p></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {activeModal && (
        <div className="profile-modal-overlay" onClick={() => setActiveModal(null)}>
          {activeModal === 'edit' && (
            <div className="profile-modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>Edit Profile</h3>
              <div className="modal-form-group"><label>Full Name</label><input type="text" name="name" value={userData.name} onChange={handleChange} className="modal-input" /></div>
              <div className="modal-form-group"><label>Email</label><input type="email" name="email" value={userData.email} onChange={handleChange} className="modal-input" /></div>
              <div className="modal-form-group"><label>Bio</label><textarea name="bio" value={userData.bio} onChange={handleChange} rows="3" className="modal-input modal-textarea" /></div>
              <div className="modal-form-group"><label>Location</label><input type="text" name="location" value={userData.location} onChange={handleChange} className="modal-input" /></div>
              <div className="modal-form-group"><label>Phone</label><input type="text" name="phone" value={userData.phone} onChange={handleChange} className="modal-input" /></div>
              
              <div className="modal-form-group">
                <label>Profile Picture URL</label>
                <input 
                  type="text" 
                  name="profile_pic" 
                  value={userData.profile_pic || ''} 
                  onChange={handleChange} 
                  className="modal-input" 
                  placeholder="https://example.com/pic.jpg" 
                />
              </div>

              <div className="modal-actions">
                <button className="modal-cancel" onClick={() => setActiveModal(null)}>Cancel</button>
                <button className="modal-save" onClick={handleSaveProfile}>Save Changes</button>
              </div>
            </div>
          )}

          {activeModal === 'password' && (
            <div className="profile-modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>Change Password</h3>
              <div className="modal-form-group"><input type="password" placeholder="Current Password" className="modal-input" value={passwords.current} onChange={(e) => setPasswords({...passwords, current: e.target.value})} /></div>
              <div className="modal-form-group"><input type="password" placeholder="New Password" className="modal-input" value={passwords.newPass} onChange={(e) => setPasswords({...passwords, newPass: e.target.value})} /></div>
              <div className="modal-form-group"><input type="password" placeholder="Confirm New Password" className="modal-input" value={passwords.confirm} onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} /></div>
              <div className="modal-actions">
                <button className="modal-cancel" onClick={() => setActiveModal(null)}>Cancel</button>
                <button className="modal-save" onClick={handleChangePassword}>Update</button>
              </div>
            </div>
          )}

          {activeModal === 'logout' && (
            <div className="profile-modal-box" onClick={(e) => e.stopPropagation()}>
              <h3>Logout</h3>
              <p className="logout-message">Are you sure you want to logout?</p>
              <div className="confirm-actions">
                <button className="btn-confirm-cancel" onClick={() => setActiveModal(null)}>Cancel</button>
                <button className="btn-confirm-yes" onClick={handleLogout}>Yes, Logout</button>
              </div>
            </div>
          )}
        </div>
      )}

      {popup.isOpen && (
        <div className="confirm-overlay" onClick={() => setPopup({ ...popup, isOpen: false })} style={{ zIndex: 3000 }}>
          <div className={`confirm-modal custom-popup ${darkMode ? 'popup-dark' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              {popup.type === 'success' ? (
                <i className="fa-solid fa-circle-check" style={{ fontSize: '40px', color: '#10B981' }}></i>
              ) : (
                <i className="fa-solid fa-circle-exclamation" style={{ fontSize: '40px', color: '#EF4444' }}></i>
              )}
            </div>
            <h3>{popup.title}</h3>
            <p style={{ marginBottom: '24px' }}>{popup.message}</p>
            <button 
              className="btn-confirm-yes" 
              onClick={() => setPopup({ ...popup, isOpen: false })}
              style={{ width: '100%', background: popup.type === 'success' ? '#10B981' : '#EF4444' }}
            >
              Okay
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;