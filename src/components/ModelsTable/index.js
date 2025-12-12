import React, {useEffect, useMemo, useState} from 'react';
import {allModels} from '@site/src/data/models';
import styles from './styles.module.css';

export default function ModelsTable(){
  const [q, setQ] = useState('');
  const [task, setTask] = useState('all');
  const [live, setLive] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function fetchModels(){
      try {
        const resp = await fetch('https://meity-auth.ulcacontrib.org/ulca/apis/v0/model/getModelsAllPipelineWithScript', {
          method: 'POST',
          headers: {
            'accept': 'application/json',
            'content-type': 'application/json',
          },
          body: JSON.stringify({ pipelineTasks: [ { taskType: 'translation' }, { taskType: 'tts' }, { taskType: 'asr' } ] })
        });
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const json = await resp.json();
        if (cancelled) return;
        const mapEntry = (e, taskType) => ({
          serviceId: e.serviceId,
          name: e.name,
          description: e.description,
          defaultModel: !!e.defaultModel,
          languages: [
            {
              sourceLanguage: e.language?.sourceLanguage,
              targetLanguage: e.language?.targetLanguage,
              sourceScriptCode: e.language?.sourceScriptCode,
              targetScriptCode: e.language?.targetScriptCode,
            }
          ],
          taskType,
        });
        const out = [];
        for (const block of json.pipelineResponseConfig || []){
          if (!Array.isArray(block.config)) continue;
          for (const entry of block.config){
            if (block.taskType === 'translation') out.push(mapEntry(entry, 'translation'));
            else if (block.taskType === 'tts') out.push(mapEntry(entry, 'tts'));
            else if (block.taskType === 'asr') out.push(mapEntry(entry, 'asr'));
          }
        }
        setLive(out);
      } catch (e){
        if (!cancelled) setError(e.message || String(e));
      }
    }
    fetchModels();
    return () => { cancelled = true; };
  }, []);

  const baseRows = live?.length ? live : allModels();
  const rows = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return baseRows.filter(m => {
      if (task !== 'all' && m.taskType !== task) return false;
      if (!ql) return true;
      return (
        m.serviceId.toLowerCase().includes(ql) ||
        (m.name||'').toLowerCase().includes(ql) ||
        (m.description||'').toLowerCase().includes(ql)
      );
    });
  }, [q, task, baseRows]);

  return (
    <div className={styles.wrapper}>
      {error && <div style={{color:'var(--ifm-color-danger)', fontSize:'.85rem'}}>Live fetch failed: {error}. Showing fallback data.</div>}
      <div className={styles.filters}>
        <input className={styles.input} placeholder="Search serviceId, name, description" value={q} onChange={(e)=>setQ(e.target.value)} />
        <select className={styles.select} value={task} onChange={(e)=>setTask(e.target.value)}>
          <option value="all">All tasks</option>
          <option value="translation">Translation</option>
          <option value="tts">Text to Speech</option>
          <option value="asr">Speech to Text</option>
        </select>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th style={{width:'28%'}}>Service ID</th>
              <th style={{width:'18%'}}>Name</th>
              <th>Supported languages</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(m => (
              <tr key={m.serviceId}>
                <td><code>{m.serviceId}</code></td>
                <td>{m.name}{m.defaultModel && <span className={styles.badge}>default</span>}</td>
                <td>
                  <div className={styles.langsCell}>
                    {m.languages.map((l,i) => (
                      <span key={i} className={styles.langChip}>{l.sourceLanguage}{l.targetLanguage && l.targetLanguage!==l.sourceLanguage ? `→${l.targetLanguage}`:''}</span>
                    ))}
                  </div>
                </td>
                <td className={styles.desc}>{m.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
