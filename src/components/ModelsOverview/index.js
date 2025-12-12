import React, {useEffect, useState} from 'react';
import {translationModels, ttsModels, asrModels} from '@site/src/data/models';
import styles from './styles.module.css';

function ModelCard({model}){
  return (
    <div className={styles.modelCard}>
      <div className={styles.modelName}>{model.name}</div>
      <div className={styles.modelService}>{model.serviceId}</div>
      <div className={styles.modelDesc}>{model.description}</div>
      <div className={styles.modelLangs}>
        {model.languages.slice(0,4).map((l,i) => (
          <span key={i} className={styles.langChip}>{l.sourceLanguage}{l.targetLanguage && l.targetLanguage!==l.sourceLanguage ? `→${l.targetLanguage}`:''}</span>
        ))}
        {model.languages.length > 4 && <span className={styles.more}>+{model.languages.length-4} more</span>}
      </div>
      {model.defaultModel && <span className={styles.badge}>default</span>}
    </div>
  );
}

export default function ModelsOverview(){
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
        if (!resp.ok) {
          throw new Error('HTTP ' + resp.status);
        }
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
        const translation = [];
        const tts = [];
        const asr = [];
        for (const block of json.pipelineResponseConfig || []){
          if (!Array.isArray(block.config)) continue;
          for (const entry of block.config){
            if (block.taskType === 'translation') translation.push(mapEntry(entry, 'translation'));
            else if (block.taskType === 'tts') tts.push(mapEntry(entry, 'tts'));
            else if (block.taskType === 'asr') asr.push(mapEntry(entry, 'asr'));
          }
        }
        setLive({ translation, tts, asr });
      } catch (e){
        if (!cancelled) setError(e.message || String(e));
      }
    }
    fetchModels();
    return () => { cancelled = true; };
  }, []);

  const t = live?.translation?.length ? live.translation : translationModels;
  const tts = live?.tts?.length ? live.tts : ttsModels;
  const a = live?.asr?.length ? live.asr : asrModels;

  return (
    <div className={styles.wrapper}>
      {error && <div style={{color:'var(--ifm-color-danger)', fontSize:'.8rem'}}>Live fetch failed: {error}. Showing fallback data.</div>}
      <Section title="Translation" models={t.slice(0,4)} />
      <Section title="Text to Speech" models={tts.slice(0,4)} />
      <Section title="Speech to Text" models={a.slice(0,4)} />
      <div className={styles.viewAll}><a href="/docs/models/catalog">View all models →</a></div>
    </div>
  );
}

function Section({title, models}){
  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>{title}</h3>
      <div className={styles.grid}>
        {models.map(m => <ModelCard key={m.serviceId} model={m} />)}
      </div>
    </div>
  );
}
