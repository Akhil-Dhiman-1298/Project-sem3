import MemberCard from "./MemberCard";

function MemberList({ members, onRoleSelect, isAdmin }) {
  if (!members || members.length === 0) {
    return <p style={{ textAlign: 'center', marginTop: '20px', color: '#64748b' }}>No members found.</p>;
  }

  return (
    <div className="member-list">
      {members.map((member) => (
        <MemberCard 
          key={member.id} 
          member={member} 
          onRoleSelect={onRoleSelect} 
          isAdmin={isAdmin} 
        />
      ))}
    </div>
  );
}

export default MemberList;