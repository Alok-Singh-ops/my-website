import React, {useState} from 'react';

// Simple client-side Try It for Dhruva pipeline API.
// Notes:
// - Do NOT hardcode secrets. Paste a temporary token when testing.
// - Browser calls may be blocked by CORS depending on API settings.
// - If CORS blocks, use the curl command or a REST client (Thunder Client/Postman).

export default function TryDhruva() {
  const [token, setToken] = useState('');
  const [source, setSource] = useState('मेरा नाम विहिर है और मैं भाषाावर्ष यूज कर रहा हूँ');
  const [sourceLang, setSourceLang] = useState('hi');
  const [targetLang, setTargetLang] = useState('gu');
  const [serviceId, setServiceId] = useState('ai4bharat/indictrans-v2-all-gpu--t4');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  async function onTry(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResponse(null);

    if (!token) {
      setLoading(false);
      setError('Please enter an Authorization token.');
      return;
    }

    const body = {
      pipelineTasks: [
        {
          taskType: 'translation',
          config: {
            language: { sourceLanguage: sourceLang, targetLanguage: targetLang },
            serviceId,
          },
        },
      ],
      inputData: {
        input: [{ source }],
      },
    };

    try {
      const res = await fetch('https://dhruva-api.bhashini.gov.in/services/inference/pipeline', {
        method: 'POST',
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

  return (
    <div style={{border: '1px solid var(--ifm-color-emphasis-300)', borderRadius: 8, padding: 16, marginTop: 16}}>
      <h3 style={{marginTop: 0}}>Try it</h3>
      <form onSubmit={onTry}>
        <div style={{display: 'grid', gap: 12}}>
          <label>
            Authorization token
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Paste your token (will not be saved)"
              style={{width: '100%'}}
            />
          </label>
          <div style={{display: 'flex', gap: 12}}>
            <label style={{flex: 1}}>
              Source language
              <input value={sourceLang} onChange={(e) => setSourceLang(e.target.value)} />
            </label>
            <label style={{flex: 1}}>
              Target language
              <input value={targetLang} onChange={(e) => setTargetLang(e.target.value)} />
            </label>
          </div>
          <label>
            Service ID
            <input value={serviceId} onChange={(e) => setServiceId(e.target.value)} style={{width: '100%'}} />
          </label>
          <label>
            Text to translate
            <textarea value={source} onChange={(e) => setSource(e.target.value)} rows={3} style={{width: '100%'}} />
          </label>
          <div>
            <button type="submit" disabled={loading}>
              {loading ? 'Running…' : 'Run'}
            </button>
          </div>
        </div>
      </form>
      {error && (
        <div style={{marginTop: 12, color: 'var(--ifm-color-danger)'}}>
          <strong>Error:</strong> {error}
          <div style={{fontSize: '0.9em', opacity: 0.8, marginTop: 6}}>
            If this is a CORS error, run the curl command locally or use a REST client.
          </div>
        </div>
      )}
      {response && (
        <div style={{marginTop: 12}}>
          <strong>Response</strong>
          <pre style={{whiteSpace: 'pre-wrap'}}>{JSON.stringify(response, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
