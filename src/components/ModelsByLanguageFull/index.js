import React, {useEffect, useMemo, useState} from 'react';
import {translationModels as fallbackTranslation} from '@site/src/data/models';
import {fetchPipelineModels} from '@site/src/lib/modelsApi';
import styles from './styles.module.css';
import SearchableSelect from '@site/src/components/ui/SearchableSelect';

function pairKey(src, tgt){
  return `${(src||'').toLowerCase()}->${(tgt||'').toLowerCase()}`;
}

function normalize(models){
  const out = [];
  for (const m of models){
    const langs = Array.isArray(m.languages) && m.languages.length ? m.languages : [{}];
    for (const l of langs){
      out.push({
        serviceId: m.serviceId,
        name: m.name,
        description: m.description,
        defaultModel: !!m.defaultModel,
        src: l.sourceLanguage,
        tgt: l.targetLanguage,
      });
    }
  }
  return out;
}

export default function ModelsByLanguageFull(){
  const [live, setLive] = useState(null);
  const [error, setError] = useState('');
  const [srcFilter, setSrcFilter] = useState('');
  const [tgtFilter, setTgtFilter] = useState('');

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
  const rows = useMemo(() => normalize(data), [data]);

  const srcOptions = useMemo(() => {
    const s = new Set(rows.map(r => r.src).filter(Boolean));
    return Array.from(s).sort();
  }, [rows]);
  const tgtOptions = useMemo(() => {
    const s = new Set(rows.map(r => r.tgt).filter(Boolean));
    return Array.from(s).sort();
  }, [rows]);

  const grouped = useMemo(() => {
    const map = new Map();
    for (const r of rows){
      // Skip entries without a valid language pair
      if (!r.src || !r.tgt) continue;
      if ((srcFilter && r.src !== srcFilter) || (tgtFilter && r.tgt !== tgtFilter)) continue;
      const key = pairKey(r.src, r.tgt);
      if (!map.has(key)) map.set(key, { src: r.src, tgt: r.tgt, models: [] });
      map.get(key).models.push(r);
    }
    const arr = Array.from(map.values());
    arr.sort((a,b) => {
      const as = a.src || '';
      const bs = b.src || '';
      if (as === bs) return (a.tgt || '').localeCompare(b.tgt || '');
      return as.localeCompare(bs);
    });
    return arr;
  }, [rows, srcFilter, tgtFilter]);

  return (
    <div className={styles.wrapper}>
      {error && <div className={styles.error}>Live fetch failed: {error}. Showing fallback data.</div>}
      <div className={styles.filters}>
        <div className={styles.filterItem}>
          <SearchableSelect
            label="Source language"
            placeholder="All"
            options={srcOptions}
            value={srcFilter}
            onChange={setSrcFilter}
            clearable
          />
        </div>
        <div className={styles.filterItem}>
          <SearchableSelect
            label="Target language"
            placeholder="All"
            options={tgtOptions}
            value={tgtFilter}
            onChange={setTgtFilter}
            clearable
          />
        </div>
      </div>

      <div className={styles.grid}>
        {grouped.map(group => (
          <div key={`${group.src}->${group.tgt}`} className={styles.card}>
            <div className={styles.cardTitle}>{group.src} → {group.tgt}</div>
            <ul className={styles.list}>
              {group.models.map((m, idx) => (
                <li key={`${m.serviceId}-${idx}`} className={styles.item}>
                  <div className={styles.itemTop}>
                    <span className={styles.name}>{m.name || m.serviceId}</span>
                    {m.defaultModel && <span className={styles.badge}>default</span>}
                  </div>
                  <div className={styles.sid}><code>{m.serviceId}</code></div>
                  {m.description && <div className={styles.desc}>{m.description}</div>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
