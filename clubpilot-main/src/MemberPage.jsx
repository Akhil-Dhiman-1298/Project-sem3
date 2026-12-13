import React from "react";
import { useLocation } from "react-router-dom";
import MemberSidebar from "./MemberSidebar";
import CoreMemberHub from "./Members/pages/CoreMemberHub";
import CoreMemberTasks from "./Members/pages/CoreMemberTasks";
import CoreMemberVerification from "./Members/pages/CoreMemberVerification";
import EventPage from "./EventPage";
import { useTheme } from './ThemeContext';

function MemberPage({ currentMemberId, tasks = [], setTasks, events = [], setEvents, role, goToLanding, goToProfile, dispatch, onRefresh }) {
  const { darkMode } = useTheme();
  const location = useLocation(); 
  
  const path = location.pathname;
  const activeTab = 
    path === '/member/tasks' ? 'tasks' :
    path === '/member/events' ? 'events' :
    path === '/member/verification' ? 'verification' : 
    'hub';

  // 🔥 SAFE SPLIT: Prevents crash if currentMemberId is a number or undefined
  const cleanMemberId = currentMemberId 
    ? String(currentMemberId).split('_').pop() 
    : null;

  return (
    <div className={darkMode ? "main-layout dark" : "main-layout"}>
      <MemberSidebar
        goToProfile={goToProfile}
        currentPage={activeTab === 'hub' ? 'landing' : activeTab}
      />
      <div className="content-area" style={{ paddingTop: "0px" }}>
        
        {activeTab === "hub" && (
          <CoreMemberHub key="hub" memberId={cleanMemberId} tasks={tasks} />
        )}
        
        {activeTab === "tasks" && (
          <CoreMemberTasks
            key="tasks"
            memberId={cleanMemberId}
            tasks={tasks}
            setTasks={setTasks}
          />
        )}
        
        {activeTab === "events" && (
          <EventPage
            key="events"
            darkMode={darkMode}
            role={role}
            events={events}
            setEvents={setEvents}
            dispatch={dispatch}
            currentMemberId={currentMemberId}
            onRefresh={onRefresh}
          />
        )}
        
        {activeTab === "verification" && (
          <CoreMemberVerification key="verification" />
        )}
        
      </div>
    </div>
  );
}

export default MemberPage;