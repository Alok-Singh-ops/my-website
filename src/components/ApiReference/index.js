import React, {useState} from 'react';
import styles from './styles.module.css';

// Simple Chip used by the Try-it UI
function Chip({label, active, onClick}){
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 10px',
        borderRadius: 16,
        border: active ? '1px solid var(--ifm-color-primary)' : '1px solid var(--ifm-color-emphasis-200)',
        background: active ? 'var(--ifm-color-primary)' : 'transparent',
        color: active ? 'white' : 'var(--ifm-color-emphasis-900)',
        cursor: 'pointer',
        marginRight: 8,
      }}
    >
      {label}
    </button>
  );
}

export default function ApiReference({initialMethod = 'POST'}){
  const [method, setMethod] = useState(initialMethod);
  const [token, setToken] = useState('');
  const [sourceLang, setSourceLang] = useState('hi');
  const [targetLang, setTargetLang] = useState('gu');
  const [serviceId, setServiceId] = useState('ai4bharat/indictrans-v2-all-gpu--t4');
  const [sourceText, setSourceText] = useState('मेरा नाम विहिर है और मैं भाषाावर्ष यूज कर रहा हूँ');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState('');

  function buildCurl() {
    if (method === 'GET') {
      // For this API GET may not be supported; show an example query string
      const qs = `?sourceLanguage=${encodeURIComponent(sourceLang)}&targetLanguage=${encodeURIComponent(targetLang)}&serviceId=${encodeURIComponent(serviceId)}&source=${encodeURIComponent(sourceText)}`;
      return `curl --location 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline${qs}' \\
  --header 'Accept: */*' \\
  --header 'Authorization: YOUR_AUTH_TOKEN_HERE'`;
    }

    const body = JSON.stringify({
      pipelineTasks: [
        {
          taskType: 'translation',
          config: {
            language: { sourceLanguage: sourceLang, targetLanguage: targetLang },
            serviceId,
          },
        },
      ],
      inputData: { input: [{ source: sourceText }] },
    }, null, 2);

    // Escape single quotes by closing and reopening quotes in shell-friendly way
    const singleQuotedBody = body.replace(/'/g, "'\\''");

    return `curl --location 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline' \\
  --header 'Accept: */*' \\
  --header 'User-Agent: Docusaurus TryIt' \\
  --header 'Authorization: YOUR_AUTH_TOKEN_HERE' \\
  --header 'Content-Type: application/json' \\
  --data '${singleQuotedBody}'`;
  }

  async function onRun(e){
    e && e.preventDefault();
    setLoading(true);
    setError('');
    setResponse(null);

    if (!token) {
      setError('Please enter an Authorization token to run the request from the browser.');
      setLoading(false);
      return;
    }

    const body = {
      pipelineTasks: [
        {
          taskType: 'translation',
          config: { language: { sourceLanguage: sourceLang, targetLanguage: targetLang }, serviceId },
        },
      ],
      inputData: { input: [{ source: sourceText }] },
    };

    try {
      const res = await fetch('https://dhruva-api.bhashini.gov.in/services/inference/pipeline', {
        method: method,
        headers: {
          'Accept': '*/*',
          'Content-Type': 'application/json',
          'Authorization': token,
          'User-Agent': 'Docusaurus TryIt',
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`HTTP ${res.status}: ${text}`);
      }

      const json = await res.json();
      setResponse(json);
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  async function copyCurl(){
    try{
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(buildCurl());
      } else {
        // fallback: create temporary textarea
        const ta = document.createElement('textarea');
        ta.value = buildCurl();
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      // no explicit UI; caller sees clipboard updated
    }catch(e){
      // ignore
    }
  }

  return (
    <div className={styles.apiCard}>
      <div className={styles.header}>
        <h3 className={styles.title}>Text-to-Text • Translation</h3>
        <div className={styles.chips} role="tablist" aria-label="HTTP method selector">
          <button type="button" className={`${styles.chip} ${method==='POST'?styles.chipActive:''}`} onClick={() => setMethod('POST')} aria-selected={method==='POST'}>POST</button>
          <button type="button" className={`${styles.chip} ${method==='GET'?styles.chipActive:''}`} onClick={() => setMethod('GET')} aria-selected={method==='GET'}>GET</button>
        </div>
      </div>

      <div className={styles.layout}>
        <form className={styles.form} onSubmit={onRun}>
          <div>
            <div className={styles.label}>Authorization token</div>
            <input
              className={styles.input}
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your token (not saved)"
            />
          </div>

          <div className={styles.row}>
            <div>
              <div className={styles.label}>Source language</div>
              <input className={styles.input} value={sourceLang} onChange={(e) => setSourceLang(e.target.value)} />
            </div>
            <div>
              <div className={styles.label}>Target language</div>
              <input className={styles.input} value={targetLang} onChange={(e) => setTargetLang(e.target.value)} />
            </div>
          </div>

            <div>
              <div className={styles.label}>Service ID</div>
              <input className={styles.input} value={serviceId} onChange={(e) => setServiceId(e.target.value)} />
            </div>

            <div>
              <div className={styles.label}>Text to translate</div>
              <textarea className={styles.textarea} value={sourceText} onChange={(e) => setSourceText(e.target.value)} rows={4} />
            </div>

            <div className={styles.actions}>
              <button className={styles.btn} type="submit" disabled={loading}>{loading ? 'Running…' : 'Run'}</button>
              <button className={`${styles.btn} ${styles.btnSecondary}`} type="button" onClick={() => { setResponse(null); setError(''); }}>Clear</button>
              <button className={`${styles.btn} ${styles.btnSecondary}`} type="button" onClick={copyCurl}>Copy curl</button>
            </div>

            {error && <div className={styles.errorBox}><strong>Error:</strong> {error}</div>}
            {response && (
              <div className={styles.responseBox}>
                <div className={styles.label}>Response</div>
                <pre>{JSON.stringify(response, null, 2)}</pre>
              </div>
            )}
        </form>

        <div className={styles.rightPanel}>
          <div className={styles.toolbar}>
            <button className={`${styles.btn} ${styles.btnSecondary}`} type="button" onClick={copyCurl}>Copy</button>
          </div>
          <pre style={{background:'var(--ifm-color-emphasis-100)', padding:'0.75rem', borderRadius:8, whiteSpace:'pre-wrap'}}>{buildCurl()}</pre>
          <div className={styles.muted} style={{marginTop:4}}>Replace <code>YOUR_AUTH_TOKEN_HERE</code> before executing.</div>
        </div>
      </div>
    </div>
  );
}
