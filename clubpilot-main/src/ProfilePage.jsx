import React, { useState, useEffect } from 'react';
import './ProfilePage.css';
import { useTheme } from './ThemeContext';

function ProfilePage({ role, username, goToLanding }) {
  const { darkMode, setDarkMode } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [activeSettingTab, setActiveSettingTab] = useState(null); 
  const [activeModal, setActiveModal] = useState(null); 

  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [popup, setPopup] = useState({ isOpen: false, title: '', message: '', type: 'success' });
  
  // We will store the exact numbers from the backend here
  const [dbStats, setDbStats] = useState(null);
  const [dbActivity, setDbActivity] = useState([]);
  const [dbUserInfo, setDbUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const currentUsername = username || role;

  // 1. Fetch everything by finding the user ID from their username
  useEffect(() => {
    if (!role) { goToLanding(); return; }

    const loadEverything = async () => {
      try {
        // Step A: Get all members to find this user's ID
        const membersRes = await fetch('http://localhost:5000/api/members');
        const members = await membersRes.json();
        const me = members.find(m => m.username === currentUsername);

        if (!me) {
          console.error("Could not find user in database");
          setIsLoading(false);
          return;
        }

        const userId = me.id;
        sessionStorage.setItem('userId', userId);

        // Step B: Get user details (email, bio, etc)
        const infoRes = await fetch(`http://localhost:5000/api/users/${userId}`);
        if (infoRes.ok) {
          setDbUserInfo(await infoRes.json());
        }

        // Step C: Get the stats
        const statsRes = await fetch(`http://localhost:5000/api/users/${userId}/profile-stats`);
        if (statsRes.ok) {
          const data = await statsRes.json();
          setDbStats(data);
          setDbActivity(data.activity || []);
        }
      } catch (err) {
        console.error("Error loading profile:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadEverything();
  }, [role, currentUsername, goToLanding]);

  if (!role) return null;

  // Handle Save Profile
  const handleSaveProfile = async () => {
    try {
      await fetch(`http://localhost:5000/api/users/${sessionStorage.getItem('userId')}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: dbUserInfo?.email || '', 
          phone: dbUserInfo?.phone || '', 
          bio: dbUserInfo?.bio || '', 
          location: dbUserInfo?.location || '', 
          profile_pic: dbUserInfo?.profile_pic || '' 
        })
      });
      if(dbUserInfo?.profile_pic) sessionStorage.setItem('profilePic', dbUserInfo.profile_pic);
      setActiveModal(null);
      setPopup({ isOpen: true, title: 'Success', message: 'Profile Updated!', type: 'success' }); 
    } catch (err) {
      setPopup({ isOpen: true, title: 'Error', message: 'Failed to update.', type: 'error' });
    }
  };

  const handleChangePassword = async () => {
    if (passwords.newPass !== passwords.confirm) return setPopup({ isOpen: true, title: 'Error', message: "Passwords don't match", type: 'error' });
    try {
      const res = await fetch(`http://localhost:5000/api/users/${sessionStorage.getItem('userId')}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.newPass })
      });
      const data = await res.json();
      if (!res.ok) return setPopup({ isOpen: true, title: 'Error', message: data.error, type: 'error' });
      
      setActiveModal(null);
      setPasswords({ current: '', newPass: '', confirm: '' });
      setPopup({ isOpen: true, title: 'Success', message: 'Password updated!', type: 'success' });
    } catch (err) {
      setPopup({ isOpen: true, title: 'Error', message: 'Server error', type: 'error' });
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    setActiveModal(null);
    goToLanding();
  };

  const formatMonthYear = (dateStr) => {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? '-' : d.toLocaleDateString("en-IN", { month: 'short', year: 'numeric' });
  };

  const getInitials = (name) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  // If page is still loading the database requests
  if (isLoading) {
    return <div style={{ textAlign: 'center', padding: '100px', fontSize: '20px' }}>Loading Profile...</div>;
  }

  return (
    <div className={`profile-page ${darkMode ? 'dark-mode' : ''}`}>
      <div className="profile-container">
        
        <div className="profile-header-top">
          <div className="profile-avatar" style={{ overflow: 'hidden' }}>
            {dbUserInfo?.profile_pic ? (
              <img src={dbUserInfo.profile_pic} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <span>{getInitials(currentUsername)}</span>
            )}
          </div>
          <div className="profile-header-info">
            <h2>{dbUserInfo?.username || currentUsername}</h2>
            <p>
              <span className="role-badge">{(dbUserInfo?.role || role).toUpperCase()}</span>
              <span className="profile-location">
                <i className="fa-solid fa-location-dot"></i> {dbUserInfo?.location || 'Not provided'}
              </span>
            </p>
          </div>
          <button className="btn-back" onClick={goToLanding}>
            <i className="fa-solid fa-arrow-left"></i> Back
          </button>
        </div>

        {/* --- DYNAMIC STATS SECTION --- */}
        <div className="profile-stats">
          {dbStats && (
            <>
              {/* ADMIN / LEADER VIEW */}
              {(dbStats.role === 'admin' || dbStats.role === 'leader') && (
                <>
                  <div className="stat-item">
                    <div className="stat-icon-wrap"><i className="fa-solid fa-calendar-plus"></i></div>
                    <span className="stat-number">{dbStats.eventsOrganized}</span>
                    <span className="stat-label">Events Organized</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <div className="stat-icon-wrap"><i className="fa-solid fa-list-check"></i></div>
                    <span className="stat-number">{dbStats.tasksCreated}</span>
                    <span className="stat-label">Tasks Created</span>
                  </div>
                </>
              )}

              {/* USER VIEW */}
              {dbStats.role === 'user' && (
                <>
                  <div className="stat-item">
                    <div className="stat-icon-wrap"><i className="fa-solid fa-calendar-check"></i></div>
                    <span className="stat-number">{dbStats.eventsJoined}</span>
                    <span className="stat-label">Events Participated</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <div className="stat-icon-wrap"><i className="fa-solid fa-user-check"></i></div>
                    <span className="stat-number">{dbStats.eventsAttended}</span>
                    <span className="stat-label">Events Attended</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <div className="stat-icon-wrap"><i className="fa-solid fa-check-circle"></i></div>
                    <span className="stat-number">{dbStats.tasksCompleted}</span>
                    <span className="stat-label">Tasks Completed</span>
                  </div>
                </>
              )}

              {/* BOTH ROLES SEE THIS */}
              <div className="stat-divider"></div>
              <div className="stat-item">
                <div className="stat-icon-wrap"><i className="fa-solid fa-clock"></i></div>
                <span className="stat-number">{formatMonthYear(dbStats.memberSince)}</span>
                <span className="stat-label">Member Since</span>
              </div>
            </>
          )}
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
                <div className="info-item"><label>Full Name</label><p>{dbUserInfo?.username || currentUsername}</p></div>
                <div className="info-item"><label>Email</label><p>{dbUserInfo?.email || 'Not provided'}</p></div>
                <div className="info-item"><label>Bio</label><p>{dbUserInfo?.bio || 'No bio added'}</p></div>
                <div className="info-item"><label>Location</label><p><i className="fa-solid fa-location-dot"></i> {dbUserInfo?.location || 'Not provided'}</p></div>
                <div className="info-item"><label>Phone</label><p><i className="fa-solid fa-phone"></i> {dbUserInfo?.phone || 'Not provided'}</p></div>
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="activity-section">
                {dbActivity.length === 0 ? (
                  <div className="activity-empty">No activity found.</div>
                ) : (
                  dbActivity.map((act, idx) => (
                    <div className="activity-item" key={idx}>
                      <div className="activity-icon">
                        {act.kind === 'organized' ? <i className="fa-solid fa-calendar-plus"></i> : <i className="fa-solid fa-calendar-check"></i>}
                      </div>
                      <div className="activity-content">
                        <h4>{act.title}</h4>
                        <p>Date: {act.event_date} · Status: <strong>{act.kind}</strong></p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="settings-section">
                <div className="setting-item clickable" onClick={() => setActiveModal('password')}>
                  <div className="setting-icon"><i className="fa-solid fa-key"></i></div>
                  <div className="setting-content"><h4>Change Password</h4><p>Update your account password</p></div>
                </div>
                <div className="setting-item clickable" onClick={() => setActiveModal('logout')}>
                  <div className="setting-icon logout-icon"><i className="fa-solid fa-right-from-bracket"></i></div>
                  <div className="setting-content"><h4 className="logout-text">Logout</h4><p>Sign out of your account</p></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {activeModal === 'edit' && (
        <div className="profile-modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="profile-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Edit Profile</h3>
            <div className="modal-form-group"><label>Email</label><input type="email" value={dbUserInfo?.email || ''} onChange={(e) => setDbUserInfo({...dbUserInfo, email: e.target.value})} className="modal-input" /></div>
            <div className="modal-form-group"><label>Bio</label><textarea value={dbUserInfo?.bio || ''} onChange={(e) => setDbUserInfo({...dbUserInfo, bio: e.target.value})} rows="3" className="modal-input modal-textarea" /></div>
            <div className="modal-form-group"><label>Location</label><input type="text" value={dbUserInfo?.location || ''} onChange={(e) => setDbUserInfo({...dbUserInfo, location: e.target.value})} className="modal-input" /></div>
            <div className="modal-form-group"><label>Phone</label><input type="text" value={dbUserInfo?.phone || ''} onChange={(e) => setDbUserInfo({...dbUserInfo, phone: e.target.value})} className="modal-input" /></div>
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => setActiveModal(null)}>Cancel</button>
              <button className="modal-save" onClick={handleSaveProfile}>Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {activeModal === 'password' && (
        <div className="profile-modal-overlay" onClick={() => setActiveModal(null)}>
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
        </div>
      )}

      {activeModal === 'logout' && (
        <div className="profile-modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="profile-modal-box" onClick={(e) => e.stopPropagation()}>
            <h3>Logout</h3>
            <p className="logout-message">Are you sure you want to logout?</p>
            <div className="confirm-actions">
              <button className="btn-confirm-cancel" onClick={() => setActiveModal(null)}>Cancel</button>
              <button className="btn-confirm-yes" onClick={handleLogout}>Yes, Logout</button>
            </div>
          </div>
        </div>
      )}

      {popup.isOpen && (
        <div className="confirm-overlay" onClick={() => setPopup({ ...popup, isOpen: false })} style={{ zIndex: 3000 }}>
          <div className={`confirm-modal custom-popup ${darkMode ? 'popup-dark' : ''}`} onClick={(e) => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              {popup.type === 'success' ? <i className="fa-solid fa-circle-check" style={{ fontSize: '40px', color: '#10B981' }}></i> : <i className="fa-solid fa-circle-exclamation" style={{ fontSize: '40px', color: '#EF4444' }}></i>}
            </div>
            <h3>{popup.title}</h3>
            <p style={{ marginBottom: '24px' }}>{popup.message}</p>
            <button className="btn-confirm-yes" onClick={() => setPopup({ ...popup, isOpen: false })} style={{ width: '100%', background: popup.type === 'success' ? '#10B981' : '#EF4444' }}>Okay</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;