import { useState, useEffect } from "react";
import MemberList from "../components/MemberList";
import "../Members.css";

function MembersDashboard() {
  const [members, setMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [loading, setLoading] = useState(true);

  // 🔥 Custom Confirmation Modal State
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, member: null, newRole: "" });

  const fetchMembers = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/members');
      if (res.ok) {
        const data = await res.json();
        setMembers(data);
      } else {
        console.error("Failed to fetch members. Status:", res.status);
      }
    } catch (err) {
      console.error("Error fetching members:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  // 🔥 Jab dropdown se role select ho, tab popup kholo
  const handleRoleSelect = (member, newRole) => {
    if (member.role === newRole) return; 
    setConfirmModal({ isOpen: true, member, newRole });
  };

  // 🔥 Popup me "Yes" dabane pe API Call
  const confirmRoleChange = async () => {
    const { member, newRole } = confirmModal;
    try {
      const res = await fetch(`http://localhost:5000/api/members/${member.id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      
      if (!res.ok) {
        const errData = await res.json();
        alert(errData.error || "Failed to change role.");
        setConfirmModal({ isOpen: false, member: null, newRole: "" });
        return;
      }

      // UI turant update karo
      setMembers(members.map(m => m.id === member.id ? { ...m, role: newRole } : m));
      
      // Backend se naya data fetch karo taaki naya member_id bhi aa jaye
      fetchMembers(); 

      setConfirmModal({ isOpen: false, member: null, newRole: "" });
    } catch (err) {
      console.error("Error changing role:", err);
      alert("Server error while changing role.");
    }
  };

  const filteredMembers = members.filter((member) => {
    const matchesSearch = member.username.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === "All" || member.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const totalMembers = members.length;
  const coreMembers = members.filter(m => m.role === 'core-member').length; // Fixed logic
  const admins = members.filter(m => m.role === 'admin').length;

  if (loading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading members...</div>;

  return (
    <div className="members-dashboard">
      <div className="members-header">
        <div>
          <h1 style={{ textAlign: "left" }}>Your Club Members</h1>
          <p>View and keep track of the core members in your club.</p>
        </div>
      </div>

      <div className="members-stats">
        <div className="members-stat-card">
          <span>Total Members</span>
          <strong>{totalMembers}</strong>
        </div>
        <div className="members-stat-card">
          <span>Core Members</span>
          <strong>{coreMembers}</strong>
        </div>
        <div className="members-stat-card">
          <span>Admins</span>
          <strong>{admins}</strong>
        </div>
      </div>

      <section className="members-section">
        <div className="members-section-header">
          <div>
            <h2>Core Members</h2>
            <p>Members currently active in the club.</p>
          </div>

          <div className="members-filters">
            <input
              type="text"
              placeholder="Search members..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            {/* Removed Admin from filter */}
            <select value={selectedRole} onChange={(event) => setSelectedRole(event.target.value)}>
              <option value="All">All Roles</option>
              <option value="leader">Leader</option>
              <option value="core-member">Core Member</option>
              <option value="user">User</option>
            </select>
          </div>
        </div>

        <MemberList 
          members={filteredMembers} 
          onRoleSelect={handleRoleSelect} 
          isAdmin={sessionStorage.getItem('userRole')?.toLowerCase() === 'admin'}
        />
      </section>

      {/* 🔥 CUSTOM CONFIRMATION MODAL */}
      {confirmModal.isOpen && (
        <div className="confirm-overlay" onClick={() => setConfirmModal({ isOpen: false, member: null, newRole: "" })}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Change Role</h3>
            <p>
              Are you sure you want to change <strong>{confirmModal.member.username}</strong>'s role from <strong>{confirmModal.member.role}</strong> to <strong>{confirmModal.newRole}</strong>?
            </p>
            <div className="confirm-actions">
              <button className="btn-confirm-cancel" onClick={() => setConfirmModal({ isOpen: false, member: null, newRole: "" })}>
                Cancel
              </button>
              <button className="btn-confirm-yes" onClick={confirmRoleChange}>
                Yes, Change Role
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MembersDashboard;