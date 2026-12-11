import MemberCard from "./MemberCard";

function MemberList({ members }) {
  if (!members || members.length === 0) {
    return (
      <div style={{ padding: "20px", textAlign: "center", color: "#64748B" }}>
        No members found.
      </div>
    );
  }

  return (
    <div className="member-list">
      {members.map((member) => (
        <MemberCard key={member.id} member={member} />
      ))}
    </div>
  );
}

export default MemberList;