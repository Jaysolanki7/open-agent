import type { RefObject } from 'react';
import { useState } from 'react';
import { Icon } from './Icon.tsx';
import { IconButton } from './IconButton.tsx';
import { ThemeToggle } from './ThemeToggle.tsx';
import { CopyButton } from './MessageList.tsx';
import type { Message } from '../api/chats.ts';
import { chatToMarkdown, chatTitleToFilename } from '../utils/chatMarkdown.ts';
import { Link } from 'react-router-dom';
import { ApiError, exportUserData } from '../api/client.ts';
type Props = {
  title: string;
  loading?: boolean;
  sidebarCollapsed: boolean;
  menuButtonRef?: RefObject<HTMLButtonElement | null>;
  onMenuClick: () => void;
  onSearchClick: () => void;
  messages?: readonly Message[];
  onShortcutsClick?: () => void;
  busy?: boolean;
};


export function AppHeader({
  title,
  loading = false,
  sidebarCollapsed,
  menuButtonRef,
  onMenuClick,
  onSearchClick,
  onShortcutsClick,
  messages = [],
  busy = false,
}: Props) {
  const disabled = messages.length === 0 || busy;
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const conversationText = () => messages
    .map((message) => `${message.role}: ${message.content}`)
    .join('\n\n');

  function exportChat() {
    if (disabled) return;

    const blob = new Blob([chatToMarkdown(title, messages)], {
      type: 'text/markdown',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = chatTitleToFilename(title);

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  function printChat() {
    if (disabled) return;
    window.print();
  }

  async function handleExportData() {
    if (exporting) return;
    setExportError('');
    setExporting(true);
    try {
      await exportUserData();
    } catch (error) {
      setExportError(error instanceof ApiError ? error.message : 'Export failed. Check your connection.');
    } finally {
      setExporting(false);
    }
  }
  return (
    <header className="flex h-18 shrink-0 items-center gap-2 px-4 sm:px-6 lg:px-10 print:mb-6 print:h-auto print:border-b print:border-hover print:px-0 print:pb-4">
      <IconButton ref={menuButtonRef}
        label="Open sidebar"
        onClick={onMenuClick}
        className={sidebarCollapsed ? 'print:hidden' : 'md:hidden print:hidden'}
      >
        <Icon name="panel" />
      </IconButton>
      <p className="min-w-0 flex-1 truncate px-2 text-[15px] font-medium print:overflow-visible print:whitespace-normal print:px-0 print:text-xl print:font-semibold">
        {title}
      </p>
      <div className="flex shrink-0 items-center gap-2 print:hidden">
        <IconButton label="Export chat as Markdown" onClick={exportChat} disabled={disabled}>
          <Icon name="download" />
        </IconButton>
        <IconButton label="Print chat" onClick={printChat} disabled={disabled}>
          <Icon name="printer" />
        </IconButton>


      <IconButton label="Search messages" onClick={onSearchClick}>
        <Icon name="search" />
      </IconButton>
      <CopyButton
        text={conversationText}
        label="Copy conversation"
        disabled={messages.length === 0 || loading || busy}
        showLabel
        className="!inline-flex !h-10 !w-auto shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-hover hover:text-text"
      />

      {exportError && (
        <p role="alert" className="text-xs text-danger">
          {exportError}
        </p>
      )}
      <button
        type="button"
        onClick={() => void handleExportData()}
        disabled={exporting}
        className="rounded-full bg-field px-3 py-1.5 text-xs font-medium text-text transition-colors hover:bg-hover disabled:opacity-60"
      >
        {exporting ? 'Exporting…' : 'Export my data'}
      </button>
      {onShortcutsClick && (
        <IconButton label="Keyboard shortcuts" onClick={onShortcutsClick}>
          <Icon name="keyboard" />
        </IconButton>
      )}
      <ThemeToggle />
      <Link
        to="/settings"
        aria-label="Settings"
        title="Settings"
        className="grid size-10 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-hover hover:text-text"
      >
        <Icon name="user" />
      </Link>
      </div>
    </header>
  );
}