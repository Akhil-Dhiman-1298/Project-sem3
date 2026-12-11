import React from 'react';
import SidebarProfileCard from './SidebarProfileCard';
import NotificationBell from './NotificationBell';
import NotificationPanel from './NotificationPanel'; // 🔥 Import add karo

function MemberSidebar({ goToHome, goToCoreMember, goToCoreClub, goToTasks, goToEvents, goToProfile, currentPage, role }) {
  return (
    <>
      <aside className={`sidebar`}>
        <div className="sidebar-scroll-area">
          <div className="logo-box">
            <div className="brand-name">Club<span>Pilot</span></div>
          </div>

          <a href="#" className={`nav-link ${currentPage === 'landing' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); goToHome(); }}>
            <i className="fa-solid fa-layer-group"></i> Overview
          </a>

          <a href="#" className={`nav-link ${currentPage === 'hub' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); goToCoreMember(); }}>
            <i className="fa-solid fa-gauge"></i> Dashboard
          </a>

          <a href="#" className={`nav-link ${currentPage === 'club' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); goToCoreClub(); }}>
            <i className="fa-solid fa-users-rectangle"></i> Club
          </a>

          <a href="#" className={`nav-link ${currentPage === 'tasks' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); goToTasks(); }}>
            <i className="fa-solid fa-list-check"></i> Tasks
          </a>

          <a href="#" className={`nav-link ${currentPage === 'events' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); goToEvents(); }}>
            <i className="fa-solid fa-calendar-check"></i> Events
          </a>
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

      {/* 🔥 Panel ko sidebar ke bahar rakha hai taaki pure screen pe khule */}
      <NotificationPanel currentUserRole="core-member" />
    </>
  );
}

export default MemberSidebar;