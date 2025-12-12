import React from 'react';
import clsx from 'clsx';
import styles from './styles.module.css';

/**
 * Button component
 * Props:
 * - variant: 'primary' | 'secondary' | 'tertiary'
 * - size: 'md' | 'lg'
 * - fullWidth: boolean
 * - disabled: boolean
 * - loading: boolean
 * - leftIcon / rightIcon: ReactNode
 */
export default function Button({
  as: As = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  leftIcon,
  rightIcon,
  className,
  children,
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <As
      className={clsx(
        styles.button,
        styles[variant],
        styles[size],
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        className,
      )}
      aria-disabled={isDisabled || undefined}
      disabled={As === 'button' ? isDisabled : undefined}
      {...props}
    >
      {leftIcon ? <span className={styles.icon}>{leftIcon}</span> : null}
      <span className={styles.label}>
        {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
        <span className={styles.text}>{children}</span>
      </span>
      {rightIcon ? <span className={styles.icon}>{rightIcon}</span> : null}
    </As>
  );
}
