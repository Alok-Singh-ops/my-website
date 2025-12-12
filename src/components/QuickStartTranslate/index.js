import React, {useState, useMemo} from 'react';
import CodeBlock from '@theme/CodeBlock';
import styles from './styles.module.css';

const DEFAULT_SERVICE_ID = 'ai4bharat/indictrans-v2-all-gpu--t4';

export default function QuickStartTranslate(){
  const [apiKey, setApiKey] = useState('');
  const [sourceLang, setSourceLang] = useState('hi');
  const [targetLang, setTargetLang] = useState('gu');
  const [serviceId, setServiceId] = useState(DEFAULT_SERVICE_ID);
  const [text, setText] = useState('मेरा नाम विहिर है और मैं भाषाावर्ष यूज कर रहा हूँ');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);

  const curl = useMemo(() => {
    const payload = {
      pipelineTasks: [
        {
          taskType: 'translation',
          config: {
            language: { sourceLanguage: sourceLang, targetLanguage: targetLang },
            serviceId,
          },
        },
      ],
      inputData: { input: [{ source: text }] },
    };
    const json = JSON.stringify(payload, null, 2);
    return [
      "curl --location 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline' \\",
      "  --header 'Accept: */*' \\",
      "  --header 'Authorization: " + apiKey + "' \\",
      "  --header 'Content-Type: application/json' \\",
      "  --data '" + json.replace(/'/g, "'\''") + "'"
    ].join('\n');
  }, [apiKey, sourceLang, targetLang, serviceId, text]);

  async function run(){
    setLoading(true); setError(''); setResponse(null);
    try {
      const resp = await fetch('https://dhruva-api.bhashini.gov.in/services/inference/pipeline', {
        method: 'POST',
        headers: {
          'Accept': '*/*',
          'Authorization': apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pipelineTasks: [
            { taskType: 'translation', config: { language: { sourceLanguage: sourceLang, targetLanguage: targetLang }, serviceId } }
          ],
          inputData: { input: [{ source: text }] }
        })
      });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const json = await resp.json();
      setResponse(json);
    } catch(e){
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  }

  function copyCurl(){
    navigator.clipboard.writeText(curl);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.title}>Use the Text-to-Text API</div>
        <div className={styles.sub}>Translate text using Dhruva. Defaults: hi → gu, service: ai4bharat/indictrans-v2-all-gpu--t4</div>
      </div>

      <div className={styles.panelGrid}>
        <div className={styles.panel}>
          <div className={styles.panelTitle}>Request</div>
          <div className={styles.form}>
            <div className={styles.field}>
              <label>Inference API key</label>
              <input value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Paste your inference API key" />
              <div className={styles.hint}>Find it in your dashboard after approval.</div>
            </div>
            <div className={styles.row}>
              <div className={styles.field}>
                <label>Source language</label>
                <select value={sourceLang} onChange={e=>setSourceLang(e.target.value)}>
                  <option value="hi">hi</option>
                  <option value="en">en</option>
                  <option value="gu">gu</option>
                  <option value="ta">ta</option>
                </select>
              </div>
              <div className={styles.field}>
                <label>Target language</label>
                <select value={targetLang} onChange={e=>setTargetLang(e.target.value)}>
                  <option value="gu">gu</option>
                  <option value="hi">hi</option>
                  <option value="en">en</option>
                  <option value="ta">ta</option>
                </select>
              </div>
            </div>
            <div className={styles.field}>
              <label>Service ID</label>
              <input value={serviceId} onChange={e=>setServiceId(e.target.value)} />
              <div className={styles.hint}>Recommended: ai4bharat/indictrans-v2-all-gpu--t4</div>
            </div>
            <div className={styles.field}>
              <label>Source text</label>
              <textarea rows={3} value={text} onChange={e=>setText(e.target.value)} placeholder="Type text to translate" />
            </div>
            <div className={styles.actions}>
              <button type="button" onClick={run} disabled={loading || !apiKey || !text} className={styles.runBtn}>{loading ? 'Translating…' : 'Translate'}</button>
            </div>
          </div>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitleRow}>
            <div className={styles.panelTitle}>curl</div>
            <button type="button" onClick={copyCurl} className={styles.copyBtn}>Copy</button>
          </div>
          <CodeBlock language="bash">{curl}</CodeBlock>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelTitle}>Response</div>
          {error && <div className={styles.error}>Error: {error}</div>}
          {!error && response && (
            <CodeBlock language="json">{JSON.stringify(response, null, 2)}</CodeBlock>
          )}
          {!error && !response && <div className={styles.placeholder}>Run a translation to see output</div>}
        </div>
      </div>
    </div>
  );
}
