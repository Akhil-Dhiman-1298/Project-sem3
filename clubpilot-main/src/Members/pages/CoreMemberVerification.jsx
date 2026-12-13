import React, { useState, useEffect } from 'react';

function CoreMemberVerification() {
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 🔥 New State for the Modal
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, eventId: null, memberId: null, username: '' });

  const fetchVerifications = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/core-member/pending-verifications');
      if (res.ok) {
        const data = await res.json();
        setVerifications(data);
      }
    } catch (err) {
      console.error("Failed to fetch verifications", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerifications();
  }, []);

  // 🔥 Modified handleVerify to trigger the modal instead of confirming immediately
  const handleVerifyClick = (eventId, memberId, username) => {
    setConfirmModal({ isOpen: true, eventId, memberId, username });
  };

  // 🔥 Actual API call happens here when user clicks "Yes" in the modal
  const confirmVerification = async () => {
    const { eventId, memberId } = confirmModal;
    
    // Close modal immediately for better UX
    setConfirmModal({ isOpen: false, eventId: null, memberId: null, username: '' });

    try {
      const res = await fetch(`http://localhost:5000/api/events/${eventId}/verify-attendance`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          member_id: memberId, 
          requesting_role: 'core-member' 
        })
      });

      if (res.ok) {
        setVerifications(prev => prev.filter(v => !(v.event_id === eventId && v.user_member_id === memberId)));
      } else {
        alert("Failed to verify.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={{ padding: '40px', textAlign: 'center', color: '#64748B', fontWeight: '500' }}>Loading verifications...</div>;

  return (
    <>
      <style>{`
        .verify-container {
          padding: 40px 30px;
          max-width: 800px;
          margin: 0 auto;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }
        
        .verify-header {
          text-align: center;
          margin-bottom: 40px;
        }
        
        .verify-header h2 {
          font-size: 28px;
          font-weight: 800;
          color: #0F172A;
          margin-bottom: 12px;
          letter-spacing: -0.5px;
        }
        
        .verify-header p {
          color: #64748B;
          font-size: 15px;
          max-width: 500px;
          margin: 0 auto;
          line-height: 1.5;
        }

        /* --- Empty State --- */
        .verify-empty {
          text-align: center;
          padding: 80px 20px;
          background: #FFFFFF;
          border-radius: 20px;
          border: 1px dashed #CBD5E1;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
          transition: all 0.3s ease;
        }
        
        .verify-empty:hover {
          border-color: #A78BFA;
          box-shadow: 0 10px 30px rgba(91, 61, 246, 0.05);
        }

        .verify-empty-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 80px;
          height: 80px;
          background: #ECFDF5;
          color: #10B981;
          border-radius: 50%;
          font-size: 32px;
          margin-bottom: 24px;
          box-shadow: 0 0 0 8px #F0FDF4;
        }

        .verify-empty h3 {
          color: #1E293B;
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .verify-empty p {
          color: #94A3B8;
          font-size: 15px;
        }

        /* --- Verification List --- */
        .verify-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .verify-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px;
          background: #FFFFFF;
          border-radius: 16px;
          border: 1px solid #E2E8F0;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.02);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .verify-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.06);
          border-color: #CBD5E1;
        }

        .verify-info {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .verify-user {
          font-size: 17px;
          font-weight: 700;
          color: #0F172A;
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .verify-user-id {
          font-size: 12px;
          font-weight: 600;
          color: #5B3DF6;
          background: #F3F0FF;
          padding: 4px 10px;
          border-radius: 20px;
        }

        .verify-event {
          margin: 0;
          font-size: 14px;
          color: #64748B;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .verify-divider {
          color: #CBD5E1;
          font-size: 10px;
        }

        /* --- Verify Button --- */
        .verify-btn {
          padding: 12px 28px;
          background: linear-gradient(135deg, #5B3DF6, #8B5CF6);
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 4px 12px rgba(91, 61, 246, 0.2);
        }

        .verify-btn:hover {
          opacity: 0.95;
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(91, 61, 246, 0.3);
        }

        .verify-btn:active {
          transform: translateY(1px);
          box-shadow: 0 2px 8px rgba(91, 61, 246, 0.2);
        }

        /* --- MODAL STYLES --- */
        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          animation: fadeIn 0.2s ease-out;
        }

        .modal-content {
          background: #FFFFFF;
          width: 100%;
          max-width: 400px;
          border-radius: 20px;
          padding: 30px;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
          animation: slideUp 0.3s ease-out;
          text-align: center;
        }

        .modal-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 60px;
          height: 60px;
          background: #F3F0FF;
          color: #5B3DF6;
          border-radius: 50%;
          font-size: 24px;
          margin-bottom: 20px;
        }

        .modal-content h3 {
          font-size: 20px;
          font-weight: 700;
          color: #0F172A;
          margin-bottom: 10px;
        }

        .modal-content p {
          font-size: 15px;
          color: #64748B;
          margin-bottom: 24px;
          line-height: 1.5;
        }

        .modal-actions {
          display: flex;
          gap: 12px;
        }

        .modal-btn {
          flex: 1;
          padding: 12px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
        }

        .modal-btn.cancel {
          background: #F1F5F9;
          color: #475569;
        }
        
        .modal-btn.cancel:hover {
          background: #E2E8F0;
        }

        .modal-btn.confirm {
          background: linear-gradient(135deg, #5B3DF6, #8B5CF6);
          color: white;
          box-shadow: 0 4px 12px rgba(91, 61, 246, 0.2);
        }
        
        .modal-btn.confirm:hover {
          opacity: 0.95;
          box-shadow: 0 6px 16px rgba(91, 61, 246, 0.3);
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      
      <div className="verify-container">
        <div className="verify-header">
          <h2>Verify Attendance</h2>
          <p>Verify the attendance of participants who marked themselves present during ongoing events.</p>
        </div>

        {verifications.length === 0 ? (
          <div className="verify-empty">
            <div className="verify-empty-icon">
              <i className="fa-solid fa-check"></i>
            </div>
            <h3>All caught up!</h3>
            <p>No pending verifications right now.</p>
          </div>
        ) : (
          <div className="verify-list">
            {verifications.map((v) => (
              <div key={`${v.event_id}-${v.user_member_id}`} className="verify-card">
                <div className="verify-info">
                  <div className="verify-user">
                    {v.username} 
                    <span className="verify-user-id">{v.user_member_id}</span>
                  </div>
                  <p className="verify-event">
                    <i className="fa-regular fa-calendar"></i>
                    {v.event_title} <span className="verify-divider">•</span> {v.event_date}
                  </p>
                </div>
                <button 
                  onClick={() => handleVerifyClick(v.event_id, v.user_member_id, v.username)}
                  className="verify-btn"
                >
                  <i className="fa-solid fa-check"></i> Verify
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 🔥 CONFIRMATION MODAL */}
      {confirmModal.isOpen && (
        <div className="modal-overlay" onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">
              <i className="fa-solid fa-shield-check"></i>
            </div>
            <h3>Confirm Approval</h3>
            <p>Are you sure you want to approve attendance for <strong>{confirmModal.username}</strong>? This action cannot be undone.</p>
            <div className="modal-actions">
              <button 
                className="modal-btn cancel" 
                onClick={() => setConfirmModal({ ...confirmModal, isOpen: false })}
              >
                Cancel
              </button>
              <button 
                className="modal-btn confirm" 
                onClick={confirmVerification}
              >
                Yes, Approve
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CoreMemberVerification;