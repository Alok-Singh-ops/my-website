import React, {useState, useMemo, useEffect, useRef} from 'react';
import { useAuth } from '../../context/AuthContext';
import { fetchUserKeys } from '../../lib/dashboardApi';
import CodeBlock from '@theme/CodeBlock';
import Button from '../../components/ui/Button';
import SearchableSelect from '../ui/SearchableSelect';
import styles from './styles.module.css';

/**
 * Generic TryOutPanel for different task types.
 * Props:
 *  - taskType: translation | tts | asr | ald | ner | transliteration
 *  - defaultSourceLang, defaultTargetLang (optional depending on task)
 *  - defaultServiceId
 *  - title, subtitle
 */
export default function TryOutPanel({
  taskType = 'translation',
  title = 'Try it out',
  subtitle = '',
  defaultSourceLang = 'hi',
  defaultTargetLang = 'gu',
  defaultServiceId = '',
}){
  const { email, token } = useAuth();
  const [keys, setKeys] = useState([]);
  const [selectedKey, setSelectedKey] = useState('');
  const [loadingKeys, setLoadingKeys] = useState(false);
  const [apiKey, setApiKey] = useState('');
  // Load keys on mount if logged in
  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (!email || !token) return;
      setLoadingKeys(true);
      try {
        const list = await fetchUserKeys({ email, token });
        if (!cancelled) setKeys(list);
      } catch {
        if (!cancelled) setKeys([]);
      } finally {
        if (!cancelled) setLoadingKeys(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [email, token]);

  // When user chooses a key, auto-fill the Authorization field
  useEffect(() => {
    if (selectedKey) setApiKey(selectedKey);
  }, [selectedKey]);
  const [sourceLang, setSourceLang] = useState(defaultSourceLang);
  const [targetLang, setTargetLang] = useState(defaultTargetLang);
  const [serviceId, setServiceId] = useState(defaultServiceId);
  const [gender, setGender] = useState('female');
  const [text, setText] = useState('');
  const [audioB64, setAudioB64] = useState(''); // placeholder for ASR/ALD
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [response, setResponse] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState(null);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const [recording, setRecording] = useState(false);

  // Extract first available base64 audio from pipelineResponse for TTS
  const audioMeta = useMemo(() => {
    if (taskType !== 'tts' || !response || typeof response !== 'object') return null;
    const pr = response.pipelineResponse;
    if (!Array.isArray(pr)) return null;

    const pick = (step) => {
      // common locations
      const direct = step?.audio?.[0]?.audioContent;
      if (direct) return { base64: direct, audioFormat: step?.config?.audioFormat, encoding: step?.config?.encoding };
      // sometimes within output arrays
      const outs = step?.output;
      if (Array.isArray(outs)) {
        for (const o of outs) {
          const b64 = o?.audio?.[0]?.audioContent || o?.output?.[0]?.audio?.[0]?.audioContent;
          if (b64) return { base64: b64, audioFormat: step?.config?.audioFormat, encoding: step?.config?.encoding };
        }
      } else if (outs && typeof outs === 'object') {
        const b64 = outs?.audio?.[0]?.audioContent;
        if (b64) return { base64: b64, audioFormat: step?.config?.audioFormat, encoding: step?.config?.encoding };
      }
      return null;
    };

    for (const step of pr) {
      if (step?.taskType !== 'tts') continue;
      const found = pick(step);
      if (found) return found;
    }
    // fallback: try any step
    for (const step of pr) {
      const found = pick(step);
      if (found) return found;
    }
    return null;
  }, [response, taskType]);

  // Build object URL for audio playback
  useEffect(() => {
    let url;
    try {
      if (taskType === 'tts' && audioMeta && typeof window !== 'undefined') {
        const fmt = (audioMeta.audioFormat || 'wav').toLowerCase();
        const mime = fmt === 'mp3' ? 'audio/mpeg' : fmt === 'ogg' ? 'audio/ogg' : fmt === 'flac' ? 'audio/flac' : 'audio/wav';
        const clean = (audioMeta.base64 || '').toString().replace(/\s+/g, '');
        // decode base64 to bytes
        const byteChars = window.atob(clean);
        const byteNumbers = new Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mime });
        url = URL.createObjectURL(blob);
        setAudioUrl(url);
      } else {
        setAudioUrl(null);
      }
    } catch {
      setAudioUrl(null);
    }
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [audioMeta, taskType]);

  const payload = useMemo(() => {
    const pipelineTasks = [];
    const config = { serviceId };

    if (taskType === 'translation') {
      config.language = { sourceLanguage: sourceLang, targetLanguage: targetLang };
    } else if (taskType === 'tts') {
      config.language = { sourceLanguage: sourceLang };
      config.gender = gender;
      // voice / speed options could go here later
    } else if (taskType === 'asr' || taskType === 'ald') {
      config.language = { sourceLanguage: sourceLang };
    } else if (taskType === 'transliteration') {
      config.language = { sourceLanguage: sourceLang, targetLanguage: targetLang };
    } else if (taskType === 'ner') {
      config.language = { sourceLanguage: sourceLang };
    }

    pipelineTasks.push({ taskType, config });

    const inputObj = {};
    if (taskType === 'asr' || taskType === 'ald') {
      inputObj.audio = [{ audioContent: audioB64 || '<base64-audio>' }];
    } else {
      inputObj.input = [{ source: text || '<text>' }];
    }

    return { pipelineTasks, inputData: inputObj };
  }, [taskType, serviceId, sourceLang, targetLang, text, audioB64, gender]);

  const curl = useMemo(() => {
    const json = JSON.stringify(payload, null, 2);
    return [
      "curl --location 'https://dhruva-api.bhashini.gov.in/services/inference/pipeline' \\",
      "  --header 'Accept: */*' \\",
      "  --header 'Authorization: " + apiKey + "' \\",
      "  --header 'Content-Type: application/json' \\",
      "  --data '" + json.replace(/'/g, "'\\''") + "'"
    ].join('\n');
  }, [apiKey, payload]);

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
        body: JSON.stringify(payload)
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

  // Helpers for audio input (ASR/ALD)
  function clearPreviewUrl(){
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl(null);
  }

  function onFileChange(e){
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    clearPreviewUrl();
    const preview = URL.createObjectURL(file);
    setAudioPreviewUrl(preview);
    const reader = new FileReader();
    reader.onloadend = () => {
      try {
        const res = reader.result;
        if (typeof res === 'string') {
          const base64 = res.split(',')[1] || '';
          setAudioB64(base64);
        }
      } catch {}
    };
    reader.readAsDataURL(file);
  }

  async function startRecording(){
    if (recording) return;
    try {
      const stream = await (navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? navigator.mediaDevices.getUserMedia({ audio: true }) : Promise.reject(new Error('Microphone not supported')));
      mediaStreamRef.current = stream;
      const rec = new MediaRecorder(stream);
      mediaRecorderRef.current = rec;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        clearPreviewUrl();
        const url = URL.createObjectURL(blob);
        setAudioPreviewUrl(url);
        const fileReader = new FileReader();
        fileReader.onloadend = () => {
          const res = fileReader.result;
          if (typeof res === 'string') {
            const base64 = res.split(',')[1] || '';
            setAudioB64(base64);
          }
        };
        fileReader.readAsDataURL(blob);
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach((t) => t.stop());
          mediaStreamRef.current = null;
        }
      };
      rec.start();
      setRecording(true);
    } catch (err) {
      setError(err?.message || 'Unable to access microphone');
    }
  }

  function stopRecording(){
    if (!recording) return;
    const rec = mediaRecorderRef.current;
    if (rec && rec.state !== 'inactive') rec.stop();
    setRecording(false);
  }

  function copyCurl(){
    navigator.clipboard.writeText(curl);
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div className={styles.title}>{title}</div>
        {subtitle && <div className={styles.sub}>{subtitle}</div>}
      </div>
      <div className={styles.grid}>
        <div className={styles.panel}>
          <div className={styles.panelTitle}>Request</div>
          <div className={styles.form}>
            {email && token && (
              <div className={styles.field}>
                <label>Your keys</label>
                {loadingKeys ? (
                  <div>Loading keys…</div>
                ) : keys.length > 0 ? (
                  <SearchableSelect
                    value={selectedKey}
                    onChange={v => setSelectedKey(v)}
                    options={keys.map(k => ({ value: k.serviceProviderApiKey, label: `${k.appName} — ${k.serviceProviderName}` }))}
                    placeholder="Select a serviceProviderApiKey…"
                  />
                ) : (
                  <div>No keys found for {email}</div>
                )}
              </div>
            )}
            <div className={styles.field}>
              <label>Inference API key</label>
              <input value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder="Paste your inference API key" />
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
              {(taskType === 'translation' || taskType === 'transliteration') && (
                <div className={styles.field}>
                  <label>Target language</label>
                  <select value={targetLang} onChange={e=>setTargetLang(e.target.value)}>
                    <option value="gu">gu</option>
                    <option value="hi">hi</option>
                    <option value="en">en</option>
                    <option value="ta">ta</option>
                  </select>
                </div>
              )}
            </div>
            {taskType === 'tts' && (
              <div className={styles.row}>
                <div className={styles.field}>
                  <label>Gender</label>
                  <select value={gender} onChange={e=>setGender(e.target.value)}>
                    <option value="female">female</option>
                    <option value="male">male</option>
                  </select>
                </div>
              </div>
            )}
            <div className={styles.field}>
              <label>Service ID</label>
              <input value={serviceId} onChange={e=>setServiceId(e.target.value)} placeholder="e.g. ai4bharat/indictrans-v2-all-gpu--t4" />
            </div>
            {(taskType === 'asr' || taskType === 'ald') ? (
              <>
                <div className={styles.field}>
                  <label>Audio input</label>
                  <div className={styles.inputRow}>
                    <button type="button" onClick={startRecording} disabled={recording} className={styles.recordBtn}>{recording ? 'Recording…' : 'Record'}</button>
                    <button type="button" onClick={stopRecording} disabled={!recording} className={styles.stopBtn}>Stop</button>
                    <input type="file" accept="audio/*" onChange={onFileChange} className={styles.fileInput} />
                  </div>
                  {audioPreviewUrl && (
                    <div className={styles.previewWrap}>
                      <audio controls src={audioPreviewUrl} className={styles.previewAudio} />
                    </div>
                  )}
                </div>
                <div className={styles.field}>
                  <label>Audio (base64)</label>
                  <textarea rows={3} value={audioB64} onChange={e=>setAudioB64(e.target.value)} placeholder="Paste or generate base64 audio" />
                </div>
              </>
            ) : (
              <div className={styles.field}>
                <label>Text</label>
                <textarea rows={3} value={text} onChange={e=>setText(e.target.value)} placeholder="Type input text" />
              </div>
            )}
            <div className={styles.actions}>
              <Button
                type="button"
                onClick={run}
                variant="primary"
                size="lg"
                loading={loading}
                disabled={loading || !apiKey || ((taskType==='asr' || taskType==='ald') && !audioB64)}
              >
                Run
              </Button>
            </div>
          </div>
        </div>
        <div className={styles.panel}>
          <div className={styles.panelTitleRow}>
            <div className={styles.panelTitle}>curl</div>
            <Button type="button" variant="secondary" size="md" onClick={copyCurl}>Copy</Button>
          </div>
          <CodeBlock language="bash">{curl}</CodeBlock>
        </div>
        <div className={styles.panel}>
          <div className={styles.panelTitle}>Response</div>
          {error && <div className={styles.error}>Error: {error}</div>}
          {taskType === 'tts' && audioUrl && (
            <div className={styles.audioWrap}>
              <audio controls src={audioUrl} />
              <div className={styles.audioMeta}>Playing generated audio{audioMeta?.audioFormat ? ` (${audioMeta.audioFormat})` : ''}</div>
            </div>
          )}
          {!error && response && <CodeBlock language="json">{JSON.stringify(response, null, 2)}</CodeBlock>}
          {!error && !response && <div className={styles.placeholder}>Run a request to see output</div>}
        </div>
      </div>
    </div>
  );
}
