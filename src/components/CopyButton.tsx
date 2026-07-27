import type { MouseEvent } from 'react';
import { copyToClipboard } from '../lib/clipboard';
import { useToast } from '../contexts/ToastContext';

interface Props {
  text: string;
  label: string;
  primary?: boolean;
  background?: string;
  color?: string;
}

export function CopyButton({ text, label, primary, background, color }: Props) {
  const { showToast } = useToast();

  async function handleClick(e: MouseEvent) {
    e.stopPropagation();
    const ok = await copyToClipboard(text);
    showToast(ok ? 'Copied!' : 'Could not copy — check clipboard permissions');
  }

  if (background) {
    return (
      <button
        className="btn"
        style={{ background, color: color ?? '#fff', padding: '10px 16px', fontSize: 13 }}
        onClick={(e) => void handleClick(e)}
      >
        {label}
      </button>
    );
  }

  return (
    <button className={primary ? 'btn btn-dark' : 'btn btn-secondary'} onClick={(e) => void handleClick(e)}>
      {label}
    </button>
  );
}
