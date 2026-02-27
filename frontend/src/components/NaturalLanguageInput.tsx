import { useState, useCallback } from 'react';
import { parseNaturalLanguage, parseNaturalLanguageMultiple } from '../utils/naturalLanguageParser';

export type QuickAddResult = { success: boolean; message: string };

interface Props {
  /** Single event or array of events (when multiple lines/semicolons are used) */
  onSubmit: (parsed: any) => void | Promise<QuickAddResult>;
}

export default function NaturalLanguageInput({ onSubmit }: Props) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const clearFeedback = useCallback(() => {
    setError('');
    setSuccessMessage('');
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();

    if (import.meta.env.DEV) console.log('📝 Quick add input:', input);

    const hasMultiple = /[\n;]/.test(input);
    const parsed = hasMultiple
      ? parseNaturalLanguageMultiple(input)
      : [parseNaturalLanguage(input)].filter(Boolean);

    if (parsed.length === 0) {
      setError('Could not parse input. Try: "Meeting March 6, 14:00-16:00" or multiple lines separated by newline/semicolon.');
      if (import.meta.env.DEV) console.error('❌ Parser returned no events');
      return;
    }

    if (import.meta.env.DEV) console.log('✅ Parsed result:', parsed.length === 1 ? parsed[0] : parsed);

    try {
      const result = await Promise.resolve(
        parsed.length === 1 ? onSubmit(parsed[0]) : onSubmit(parsed)
      );
      if (result && typeof result === 'object' && 'success' in result) {
        if (result.success) {
          setSuccessMessage(result.message);
          setInput('');
          setTimeout(() => setSuccessMessage(''), 5000);
        } else {
          setError(result.message);
        }
      } else {
        setInput('');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to add. Please try again.';
      setError(msg);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <textarea
          placeholder={'e.g. Meeting March 6, 14:00-16:00\nMultiple lines add multiple events'}
          value={input}
          onChange={(e) => { setInput(e.target.value); clearFeedback(); }}
          style={styles.input}
          rows={2}
        />
        <button type="submit" style={styles.button}>
          Add
        </button>
      </form>
      {error && (
        <div style={styles.messageBox} role="alert">
          <span style={styles.errorIcon}>⚠</span>
          <span style={styles.errorText}>{error}</span>
        </div>
      )}
      {successMessage && (
        <div style={styles.toast} role="status">
          <span style={styles.successIcon}>✓</span>
          <span style={styles.successText}>{successMessage}</span>
        </div>
      )}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    flex: 1,
    minWidth: 0,
  },
  form: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
    minWidth: '200px',
    resize: 'vertical',
    font: 'inherit',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
    padding: '10px 14px',
  },
  button: {
    backgroundColor: 'var(--primary)',
    padding: '10px 20px',
    flexShrink: 0,
  },
  messageBox: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    marginTop: '10px',
    padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--error-bg)',
    color: 'var(--error)',
    fontSize: '0.9rem',
  },
  errorIcon: {
    flexShrink: 0,
  },
  errorText: {
    flex: 1,
  },
  toast: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    marginTop: '10px',
    padding: '12px 14px',
    borderRadius: 'var(--radius-sm)',
    backgroundColor: 'var(--success-bg)',
    color: 'var(--success)',
    fontSize: '0.9rem',
    fontWeight: 500,
    border: '1px solid rgba(5, 150, 105, 0.2)',
  },
  successIcon: {
    flexShrink: 0,
    fontWeight: 700,
  },
  successText: {
    flex: 1,
  },
};
