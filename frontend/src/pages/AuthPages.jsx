import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Eye, EyeOff, Mail, Lock, UserRound, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
function AuthFrame({ children, mode }) {
  return (
    <div className="auth-page">
      <section className="auth-brand">
        <div className="auth-brand-inner">
          <div className="auth-logo">
            <Leaf size={31} />
          </div>
          <h1>
            Notes that
            <br />
            grow with you.
          </h1>
          <p>
            Capture ideas. Stay organized.
            <br />
            Be productive every day.
          </p>
          <div className="brand-art">
            <div className="art-paper">
              <span />
              <span />
              <span />
              <i>✓</i>
            </div>
            <div className="art-leaf leaf-one" />
            <div className="art-leaf leaf-two" />
            <div className="art-dot" />
          </div>
          <div className="auth-brand-foot">
            A calmer space for your thoughts.
          </div>
        </div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-tabs">
            <Link className={mode === 'login' ? 'selected' : ''} to="/login">
              Sign In
            </Link>
            <Link className={mode === 'signup' ? 'selected' : ''} to="/signup">
              Sign Up
            </Link>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });
  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(form.email) || !form.password) {
      toast.error('Enter a valid email and password');
      return;
    }
    setBusy(true);
    try {
      await login(form);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthFrame mode="login">
      <div className="auth-heading">
        <h2>
          Welcome Back! <span>🌿</span>
        </h2>
        <p>Log in to continue to your notes</p>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>Email Address</span>
          <div>
            <Mail size={17} />
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
        </label>
        <label className="field">
          <span>Password</span>
          <div>
            <Lock size={17} />
            <input
              type={show ? 'text' : 'password'}
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
            <button
              type="button"
              className="field-action"
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        <div className="form-between">
          <label className="check-label">
            <input type="checkbox" /> Remember me
          </label>
          <button
            type="button"
            className="text-link"
            onClick={() =>
              toast(
                'Password reset will be available when the backend is connected.',
              )
            }
          >
            Forgot Password?
          </button>
        </div>
        <button className="primary-button full-button" disabled={busy}>
          {busy ? 'Signing in...' : 'Log In'} <span>→</span>
        </button>
      </form>
      <div className="auth-foot">
        Don't have an account? <Link to="/signup">Sign Up</Link>
      </div>
      <p className="demo-hint">Demo: john.doe@example.com · password123</p>
    </AuthFrame>
  );
}
export function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });
  const submit = async (e) => {
    e.preventDefault();
    if (f.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (f.password !== f.confirm) {
      toast.error('Passwords do not match');
      return;
    }
    setBusy(true);
    try {
      await signup(f);
      toast.success('Your account is ready');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthFrame mode="signup">
      <div className="auth-heading">
        <h2>Create your account</h2>
        <p>Start collecting your ideas in one place</p>
      </div>
      <form className="auth-form" onSubmit={submit}>
        <label className="field">
          <span>Full Name</span>
          <div>
            <UserRound size={17} />
            <input
              placeholder="Your name"
              value={f.name}
              onChange={(e) => setF({ ...f, name: e.target.value })}
              required
            />
          </div>
        </label>
        <label className="field">
          <span>Email Address</span>
          <div>
            <Mail size={17} />
            <input
              type="email"
              placeholder="you@example.com"
              value={f.email}
              onChange={(e) => setF({ ...f, email: e.target.value })}
              required
            />
          </div>
        </label>
        <label className="field">
          <span>Password</span>
          <div>
            <Lock size={17} />
            <input
              type={show ? 'text' : 'password'}
              placeholder="At least 8 characters"
              value={f.password}
              onChange={(e) => setF({ ...f, password: e.target.value })}
              required
            />
            <button
              type="button"
              className="field-action"
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>
        <label className="field">
          <span>Confirm Password</span>
          <div>
            <Lock size={17} />
            <input
              type="password"
              placeholder="Repeat your password"
              value={f.confirm}
              onChange={(e) => setF({ ...f, confirm: e.target.value })}
              required
            />
          </div>
        </label>
        <label className="check-label terms">
          <input type="checkbox" required /> I agree to the Terms and Privacy
          Policy
        </label>
        <button className="primary-button full-button" disabled={busy}>
          {busy ? 'Creating account...' : 'Create Account'} <Check size={17} />
        </button>
      </form>
      <div className="auth-foot">
        Already have an account? <Link to="/login">Log In</Link>
      </div>
    </AuthFrame>
  );
}
