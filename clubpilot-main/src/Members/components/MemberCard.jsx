import { useState } from "react";

function MemberCard({ member, onRoleSelect, isAdmin }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const displayName = member.username || "Unknown";
  const displayRole = member.role || "user";
  const joinDate = member.created_at ? new Date(member.created_at).toLocaleDateString() : "N/A";
  const initial = displayName.charAt(0).toUpperCase();

  const roles = ["user", "core-member", "leader", "admin"];

  return (
    <div className="member-card">
      <div className="member-card-top">
        <div className="member-avatar">
          {initial}
        </div>
        <span className={`member-status online`}>Active</span>
      </div>

      <div className="member-card-info">
        <h3>{displayName}</h3>
        
        {isAdmin ? (
          <div className="custom-role-dropdown">
            <button className="role-dropdown-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
              {displayRole.replace('-', ' ')} <i className="fa-solid fa-chevron-down"></i>
            </button>
            {dropdownOpen && (
              <div className="role-dropdown-menu">
                {roles.map((r) => (
                  <button 
                    key={r}
                    onClick={() => {
                      onRoleSelect(member, r);
                      setDropdownOpen(false);
                    }}
                    className={displayRole === r ? "active" : ""}
                  >
                    {r.replace('-', ' ')}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p style={{ textTransform: 'capitalize', fontWeight: 'bold' }}>{displayRole.replace('-', ' ')}</p>
        )}
        
        <span>Joined: {joinDate}</span>
      </div>
    </div>
  );
}

export default MemberCard;