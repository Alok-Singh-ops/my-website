import React from 'react';
import Button from '../components/ui/Button';
import { fetchCaptcha, loginDashboard, fetchUserKeys } from '../lib/dashboardApi';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [captchaText, setCaptchaText] = React.useState('');
  const [captcha, setCaptcha] = React.useState(null); // {id, imageUrl}
  const [loadingCaptcha, setLoadingCaptcha] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [token, setToken] = React.useState(null);
  const [keys, setKeys] = React.useState([]);
  const [loadingKeys, setLoadingKeys] = React.useState(false);
  const auth = useAuth();

  const loadCaptcha = React.useCallback(async () => {
    setLoadingCaptcha(true);
    setError(null);
    try {
      const data = await fetchCaptcha();
      setCaptcha({ id: data.id, imageUrl: data.imageUrl });
      setCaptchaText('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  React.useEffect(() => { loadCaptcha(); }, [loadCaptcha]);

  async function onSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setToken(null);
    try {
      if (!captcha?.id) throw new Error('Captcha missing, refresh and retry');
      const { token, raw } = await loginDashboard({
        email,
        password,
        captcha_text: captchaText,
        captcha_id: captcha.id,
      });
      setToken(token || '(no token returned)');
      auth.setAuth(email, token);
      // After login fetch keys
      if (token) {
        setLoadingKeys(true);
        try {
          const list = await fetchUserKeys({ email, token });
          setKeys(list);
        } catch (e2) {
          setError(e2.message);
        } finally {
          setLoadingKeys(false);
        }
      }
      // Redirect if query param present
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect');
      if (redirect) {
        setTimeout(() => { window.location.replace(redirect); }, 300);
      }
    } catch (e) {
      setError(e.message);
      loadCaptcha();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={{maxWidth: 480, margin: '3rem auto', padding: '0 1rem'}}>
      <h1 style={{marginBottom: '1.5rem'}}>Dashboard Login</h1>
      <form onSubmit={onSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
        <label style={{display: 'flex', flexDirection: 'column', gap: '.35rem'}}>
          <span>Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={{padding: '.625rem .75rem', borderRadius: 8, border: '1px solid #d0d7de'}}
          />
        </label>
        <label style={{display: 'flex', flexDirection: 'column', gap: '.35rem'}}>
          <span>Password</span>
          <input
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
            style={{padding: '.625rem .75rem', borderRadius: 8, border: '1px solid #d0d7de'}}
          />
        </label>
        <div style={{display: 'flex', flexDirection: 'column', gap: '.5rem'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: '.75rem'}}>
            {captcha?.imageUrl ? (
              <img
                src={captcha.imageUrl}
                alt="Captcha"
                style={{height: 60, width: 'auto', borderRadius: 8, border: '1px solid #e2e8f0'}}
              />
            ) : (
              <div style={{height: 60, width: 120, display: 'grid', placeItems: 'center', border: '1px solid #e2e8f0', borderRadius: 8}}>
                {loadingCaptcha ? 'Loading…' : 'No image'}
              </div>
            )}
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={loadCaptcha}
              disabled={loadingCaptcha}
            >
              Refresh
            </Button>
          </div>
          <label style={{display: 'flex', flexDirection: 'column', gap: '.35rem'}}>
            <span>Captcha text</span>
            <input
              required
              value={captchaText}
              onChange={e => setCaptchaText(e.target.value)}
              style={{padding: '.625rem .75rem', borderRadius: 8, border: '1px solid #d0d7de'}}
            />
          </label>
        </div>
        {error && <div style={{color: '#c62828', background: '#fdecea', padding: '.75rem 1rem', borderRadius: 8}}>{error}</div>}
      
        <Button
          type="submit"
          size="lg"
          variant="primary"
          loading={submitting}
          disabled={submitting}
          fullWidth
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p style={{marginTop: '2rem', fontSize: '.875rem', color: 'var(--ifm-font-color-secondary)'}}>
        This form proxies directly to the public dashboard backend endpoints. Do not use real credentials on a public build.
      </p>
    </main>
  );
}
