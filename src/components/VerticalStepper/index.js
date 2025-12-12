import React from 'react';
import styles from './styles.module.css';

export function Step({title, children, index}){
  return (
    <div className={styles.step}>
      <div className={styles.markerWrapper}>
        <div className={styles.marker}>{index + 1}</div>
        <div className={styles.line} />
      </div>
      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}

export default function VerticalStepper({children}){
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <div className={styles.stepper}>
      {items.map((child, i) => React.cloneElement(child, {index: i}))}
    </div>
  );
}
