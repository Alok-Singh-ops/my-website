import React, {useEffect, useMemo, useState} from 'react';
import {translationModels as fallbackTranslation} from '@site/src/data/models';
import {fetchPipelineModels} from '@site/src/lib/modelsApi';
import styles from './styles.module.css';

function pairKey(l){
  const src = (l.sourceLanguage||'').toLowerCase();
  const tgt = (l.targetLanguage||'').toLowerCase();
  return `${src}->${tgt}`;
}

function expandPairs(models){
  // Expand each model into multiple entries if it has multiple language pairs
  const out = [];
  for (const m of models){
    const langs = Array.isArray(m.languages) && m.languages.length ? m.languages : [{}];
    for (const l of langs){
      out.push({
        ...m,
        __pair: pairKey(l),
        __src: l.sourceLanguage,
        __tgt: l.targetLanguage,
      });
    }
  }
  return out;
}

export default function ModelsByLanguage({limitPairs = 8, limitModelsPerPair = 4}){
  const [live, setLive] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetchPipelineModels(['translation']);
        if (cancelled) return;
        setLive(res.translation);
      } catch (e){
        if (!cancelled) setError(e.message || String(e));
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const data = live?.length ? live : fallbackTranslation;

  const groups = useMemo(() => {
    const map = new Map();
    for (const m of expandPairs(data)){
      if (!m.__pair || !m.__src || !m.__tgt) continue;
      if (!map.has(m.__pair)) map.set(m.__pair, { src: m.__src, tgt: m.__tgt, models: [] });
      map.get(m.__pair).models.push(m);
    }
    // sort pairs alphabetically then by count desc
    const arr = Array.from(map.values());
    arr.sort((a,b) => {
      const as = a.src || '';
      const bs = b.src || '';
      if (as === bs) return (a.tgt || '').localeCompare(b.tgt || '');
      return as.localeCompare(bs);
    });
    return arr;
  }, [data]);

  const topPairs = groups.slice(0, limitPairs);

  return (
    <div className={styles.wrapper}>
      {error && <div className={styles.error}>Live fetch failed: {error}. Showing fallback data.</div>}
      {topPairs.map(group => (
        <div key={`${group.src}->${group.tgt}`} className={styles.pairCard}>
          <div className={styles.pairTitle}>{group.src} → {group.tgt}</div>
          <ul className={styles.modelList}>
            {group.models.slice(0, limitModelsPerPair).map(m => (
              <li key={`${m.serviceId}-${m.name}`} className={styles.modelItem}>
                <div className={styles.modelHeader}>
                  <span className={styles.modelName}>{m.name || m.serviceId}</span>
                  {m.defaultModel && <span className={styles.badge}>default</span>}
                </div>
                <div className={styles.service}><code>{m.serviceId}</code></div>
                {m.description && <div className={styles.desc}>{m.description}</div>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
