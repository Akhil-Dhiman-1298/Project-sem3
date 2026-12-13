import React from 'react';
import { useNavigate, Link } from 'react-router-dom'; // Import Link
import SidebarProfileCard from './SidebarProfileCard';
import NotificationBell from './NotificationBell';
import NotificationPanel from './NotificationPanel';

function MemberSidebar({ goToProfile, currentPage }) {
  const navigate = useNavigate();

  return (
    <>
      <aside className={`sidebar`}>
        <div className="sidebar-scroll-area">
          <div className="logo-box">
            <div className="brand-name">Club<span>Pilot</span></div>
          </div>

          <Link to="/" className={`nav-link ${currentPage === 'landing' ? 'active' : ''}`}>
            <i className="fa-solid fa-layer-group"></i> Overview
          </Link>

          <Link to="/member/tasks" className={`nav-link ${currentPage === 'tasks' ? 'active' : ''}`}>
            <i className="fa-solid fa-list-check"></i> Tasks
          </Link>

          <Link to="/member/events" className={`nav-link ${currentPage === 'events' ? 'active' : ''}`}>
            <i className="fa-solid fa-calendar-check"></i> Events
          </Link>

          <Link to="/member/verification" className={`nav-link ${currentPage === 'verification' ? 'active' : ''}`}>
            <i className="fa-solid fa-clipboard-user"></i> Verification
          </Link>
          
        </div>

        <div className="sidebar-bottom-wrapper">
          <NotificationBell role="core-member" /> 
          <SidebarProfileCard 
            goToProfile={goToProfile} 
            role="core-member" 
            username={sessionStorage.getItem('username')} 
            profilePic={sessionStorage.getItem('profilePic')}
          />
        </div>
      </aside>

      <NotificationPanel currentUserRole="core-member" />
    </>
  );
}

export default MemberSidebar;