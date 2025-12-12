import React, {useEffect, useMemo, useRef, useState} from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

/**
 * SearchableSelect
 * Reusable searchable dropdown (combobox) component.
 *
 * Props:
 * - options: Array<string | {value: string, label?: string}>
 * - value: string | undefined
 * - onChange: (value: string) => void
 * - placeholder?: string (shown when no value; also used as input placeholder)
 * - label?: string (optional visual label above control)
 * - disabled?: boolean
 * - className?: string
 * - clearable?: boolean (default true)
 */
export default function SearchableSelect({
  options = [],
  value,
  onChange,
  placeholder = 'Select…',
  label,
  disabled = false,
  className,
  clearable = true,
}){
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const normOptions = useMemo(() => {
    return options.map(o => typeof o === 'string' ? { value: o, label: o } : { value: o.value, label: o.label ?? o.value });
  }, [options]);

  const selected = useMemo(() => normOptions.find(o => o.value === value) || null, [normOptions, value]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return normOptions;
    return normOptions.filter(o => (o.label || '').toLowerCase().includes(q) || (o.value || '').toLowerCase().includes(q));
  }, [normOptions, query]);

  useEffect(() => {
    function onDocClick(e){
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (open) {
      setActiveIndex(filtered.findIndex(o => o.value === value));
      // focus input when opened
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      setQuery('');
      setActiveIndex(-1);
    }
  }, [open]);

  function handleKeyDown(e){
    if (!open){
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === 'Escape'){
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown'){
      e.preventDefault();
      setActiveIndex(i => Math.min((i < 0 ? -1 : i) + 1, filtered.length - 1));
      scrollActiveIntoView();
    } else if (e.key === 'ArrowUp'){
      e.preventDefault();
      setActiveIndex(i => Math.max((i < 0 ? filtered.length : i) - 1, 0));
      scrollActiveIntoView();
    } else if (e.key === 'Enter'){
      e.preventDefault();
      if (activeIndex >= 0 && activeIndex < filtered.length){
        selectValue(filtered[activeIndex].value);
      }
    }
  }

  function scrollActiveIntoView(){
    requestAnimationFrame(() => {
      const listEl = listRef.current;
      if (!listEl) return;
      const active = listEl.querySelector(`.${styles.option}.${styles.active}`);
      if (active && active.scrollIntoView){
        active.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function selectValue(v){
    onChange?.(v);
    setOpen(false);
  }

  function clearValue(e){
    e.stopPropagation();
    onChange?.('');
    setQuery('');
  }

  const displayText = selected?.label || '';

  return (
    <div ref={rootRef} className={clsx(styles.root, className)}>
      {label && <div className={styles.label}>{label}</div>}
      <div
        className={clsx(styles.control, disabled && styles.disabled, open && styles.open)}
        tabIndex={disabled ? -1 : 0}
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => !disabled && setOpen(o => !o)}
        onKeyDown={handleKeyDown}
      >
        <div className={styles.value}>
          {!open && (displayText || placeholder)}
          {open && (
            <input
              ref={inputRef}
              className={styles.input}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={placeholder}
              onClick={e => e.stopPropagation()}
            />
          )}
        </div>
        <div className={styles.actions} onClick={e => e.stopPropagation()}>
          {clearable && !!value && (
            <button className={styles.clearBtn} title="Clear" onClick={clearValue} aria-label="Clear selection">×</button>
          )}
          <span className={styles.chev} aria-hidden>▾</span>
        </div>
      </div>

      {open && (
        <div className={styles.menu} role="listbox" ref={listRef}>
          {filtered.length === 0 && (
            <div className={styles.noResults}>No results</div>
          )}
          {filtered.map((o, idx) => {
            const isActive = idx === activeIndex;
            const isSelected = o.value === value;
            return (
              <div
                key={o.value}
                role="option"
                aria-selected={isSelected}
                className={clsx(styles.option, isActive && styles.active, isSelected && styles.selected)}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => { e.preventDefault(); selectValue(o.value); }}
              >
                <span className={styles.optionLabel}>{o.label}</span>
                {isSelected && <span className={styles.tick}>✓</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
