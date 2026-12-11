import React, { useState } from 'react';
import './LoginPage.css';
import { useTheme } from './ThemeContext';

function SignUpPage({ goToLogin }) {
  const { darkMode } = useTheme();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({ username: '', email: '', phone: '', password: '', confirmPassword: '', general: '' });
  
  // State for the custom success popup
  const [successPopup, setSuccessPopup] = useState(false);

  const handleSignUp = async (e) => {
    if (e) e.preventDefault();

    let newErrors = { username: '', email: '', phone: '', password: '', confirmPassword: '', general: '' };
    let hasError = false;

    if (!username.trim()) { newErrors.username = 'Username is required'; hasError = true; }
    if (!email.trim()) { newErrors.email = 'Email is required'; hasError = true; }
    if (!password.trim()) { newErrors.password = 'Password is required'; hasError = true; }
    if (!confirmPassword.trim()) { newErrors.confirmPassword = 'Confirm Password is required'; hasError = true; }

    if (hasError) { setErrors(newErrors); return; }

    if (password !== confirmPassword) {
      setErrors({ ...newErrors, confirmPassword: 'Passwords do not match' });
      return;
    }

    setErrors({ username: '', email: '', phone: '', password: '', confirmPassword: '', general: '' });
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, email, phone, role: 'user', bio, location })
      });

      const data = await response.json();

      if (!response.ok) {
        setErrors({ ...newErrors, general: data.error || 'Signup failed' });
        setLoading(false);
        return;
      }

      // Instead of alert, trigger the custom popup
      setSuccessPopup(true);
      setLoading(false);

    } catch (err) {
      console.error(err);
      setErrors({ ...newErrors, general: 'Server error. Backend is offline.' });
      setLoading(false);
    }
  };

  return (
    <div className={`login-page ${darkMode ? 'dark-mode' : ''}`}>
      <div className="login-shell">
        <div className="login-intro">
          <div className="login-intro-content" data-aos="fade-up" data-aos-delay="150">
            <div className="login-wordmark">Club<span>Pilot</span></div>
            <h1>Join the <span>ClubPilot community.</span></h1>
            <p>Create your account, join your club, and start managing your responsibilities today.</p>
            <div className="login-highlights">
              <div data-aos="fade-up" data-aos-delay="300"><strong>✓</strong><span>Personal task tracking</span></div>
              <div data-aos="fade-up" data-aos-delay="400"><strong>✓</strong><span>Club events at a glance</span></div>
              <div data-aos="fade-up" data-aos-delay="500"><strong>✓</strong><span>Role-based experience</span></div>
            </div>
          </div>
        </div>

        <form className="login-card" onSubmit={handleSignUp} data-aos="fade-left" data-aos-duration="1000">
          <div className="login-card-header">
            <p className="login-kicker">GET STARTED</p>
            <h2>Create your account</h2>
            <p>Fill in your details to join ClubPilot.</p>
          </div>

          <div style={{ marginTop: '16px' }}>
            <input type="text" placeholder="Username" value={username} onChange={(e) => { setUsername(e.target.value); if (errors.username) setErrors({ ...errors, username: '' }); }} className={errors.username ? 'input-error' : ''} />
            {errors.username && <span className="error-text" style={{ display: 'block', marginTop: '4px', color: '#EF4444', fontSize: '12px' }}>{errors.username}</span>}
          </div>

          <div>
            <input type="email" placeholder="Email" value={email} onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: '' }); }} className={errors.email ? 'input-error' : ''} />
            {errors.email && <span className="error-text" style={{ display: 'block', marginTop: '4px', color: '#EF4444', fontSize: '12px' }}>{errors.email}</span>}
          </div>

          <div>
            <input type="tel" placeholder="Phone Number" value={phone} onChange={(e) => { setPhone(e.target.value); if (errors.phone) setErrors({ ...errors, phone: '' }); }} className={errors.phone ? 'input-error' : ''} />
            {errors.phone && <span className="error-text" style={{ display: 'block', marginTop: '4px', color: '#EF4444', fontSize: '12px' }}>{errors.phone}</span>}
          </div>

          <div>
            <input type="password" placeholder="Password" value={password} onChange={(e) => { setPassword(e.target.value); if (errors.password) setErrors({ ...errors, password: '' }); }} className={errors.password ? 'input-error' : ''} />
            {errors.password && <span className="error-text" style={{ display: 'block', marginTop: '4px', color: '#EF4444', fontSize: '12px' }}>{errors.password}</span>}
          </div>

          <div>
            <input type="password" placeholder="Confirm Password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' }); }} className={errors.confirmPassword ? 'input-error' : ''} />
            {errors.confirmPassword && <span className="error-text" style={{ display: 'block', marginTop: '4px', color: '#EF4444', fontSize: '12px' }}>{errors.confirmPassword}</span>}
          </div>

          <div>
            <input type="text" placeholder="Location (e.g. New Delhi, India)" value={location} onChange={(e) => setLocation(e.target.value)} />
          </div>

          <div>
            <textarea placeholder="Short Bio (e.g. Tech enthusiast...)" value={bio} onChange={(e) => setBio(e.target.value)} rows="2" style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid #E2E8F0', fontSize: '14px', fontFamily: 'inherit', resize: 'none' }} />
          </div>

          {errors.general && (
            <div className="general-error-box" style={{ width: '100%', margin: '8px 0', padding: '10px', background: '#FEE2E2', color: '#DC2626', borderRadius: '8px', fontSize: '13px', textAlign: 'center' }}>
              {errors.general}
            </div>
          )}

          <button className="login-submit" type="submit" disabled={loading} style={{ marginTop: '20px' }}>
            {loading ? 'Signing Up...' : 'Sign Up'} <span>→</span>
          </button>

          <div className="login-footer">
            <p>Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); goToLogin(); }}>Login</a></p>
          </div>
        </form>
      </div>

      {/* Custom Success Popup */}
      {successPopup && (
        <div className="confirm-overlay" style={{ zIndex: 9999 }}>
          <div className="confirm-modal" style={{ textAlign: 'center', padding: '32px', maxWidth: '400px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
              <i className="fa-solid fa-circle-check" style={{ fontSize: '48px', color: '#10B981' }}></i>
            </div>
            <h3 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '10px', color: darkMode ? '#fff' : '#0F172A' }}>Account Created!</h3>
            <p style={{ color: '#64748B', marginBottom: '24px', fontSize: '15px' }}>Your account has been successfully created. Please log in to continue.</p>
            <button 
              onClick={goToLogin}
              style={{ 
                width: '100%', padding: '12px', border: 'none', borderRadius: '10px', 
                background: 'linear-gradient(135deg, #10B981, #059669)', color: 'white', 
                fontSize: '15px', fontWeight: '700', cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
              }}
            >
              Go to Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default SignUpPage;