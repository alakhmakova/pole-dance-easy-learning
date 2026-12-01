import './AdminLoginPage.css';
import Logo from '../components/Logo';
import loginPictureUrl from '../assets/images/login-pole.jpg';
import { Link, useNavigate } from "react-router";
import { useState } from 'react';
import { supabase } from '../supabase';

// Sign-in page of the admin part (/admin/login): the form on the left half, the picture on the right half.
export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setLoading(true);
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) {
            console.error(signInError);
            setError('Wrong email or password.');
            setLoading(false);
        } else {
            navigate('/admin');
        }
    }

    return (
        <div className="login-page">
            <div className="login-side">
                <div className="login-box">
                    <Logo />
                    <form className="login-form" onSubmit={handleSubmit}>
                        <h1>Admin sign in</h1>
                        <p className="login-lead">Sign in to manage site content.</p>
                        {error && <p className="login-error" role="alert">{error}</p>}
                        <div className="login-field">
                            <label htmlFor="admin-email">Email</label>
                            <input type="email" id="admin-email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
                        </div>
                        <div className="login-field">
                            <label htmlFor="admin-password">Password</label>
                            <input type="password" id="admin-password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
                        </div>
                        <button type="submit" className="btn" disabled={loading}>Sign in</button>
                    </form>
                    <Link to="/" className="login-back">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
                        Back to the site
                    </Link>
                </div>
            </div>
            <div className="login-picture">
                <img src={loginPictureUrl} alt="Illustration: a woman in a business suit holding a pole" />
            </div>
        </div>
    )
}
