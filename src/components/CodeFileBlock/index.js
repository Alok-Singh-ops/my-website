import React, {useState} from 'react';
import styles from './styles.module.css';
import clsx from 'clsx';
import CodeBlock from '@theme/CodeBlock';

export default function CodeFileBlock({filename = '.env', code = '', language = 'bash'}){
  const [copied, setCopied] = useState(false);
  function doCopy(){
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }
  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <span className={styles.filename}>{filename}</span>
        <button className={clsx(styles.copyBtn, copied && styles.copied)} onClick={doCopy} type="button">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <CodeBlock language={language}>{code}</CodeBlock>
    </div>
  );
}
