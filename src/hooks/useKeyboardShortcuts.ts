'use client';

import { useEffect, useState } from 'react';

interface UseKeyboardShortcutsProps {
  onRunDemo: () => void;
  onFocusUpload: () => void;
  onExportCsv: () => void;
  onClearSelection: () => void;
}

export function useKeyboardShortcuts({
  onRunDemo,
  onFocusUpload,
  onExportCsv,
  onClearSelection,
}: UseKeyboardShortcutsProps) {
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing inside an input or textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      // Ctrl + D -> Run One-Click Demo
      if (isCmdOrCtrl && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        onRunDemo();
      }

      // Ctrl + U -> Focus Upload
      if (isCmdOrCtrl && e.key.toLowerCase() === 'u') {
        e.preventDefault();
        onFocusUpload();
      }

      // Ctrl + E -> Export CSV
      if (isCmdOrCtrl && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        onExportCsv();
      }

      // Esc -> Clear selection or close modals
      if (e.key === 'Escape') {
        setIsShortcutsModalOpen(false);
        onClearSelection();
      }

      // ? -> Toggle shortcuts modal
      if (e.key === '?' && !isCmdOrCtrl) {
        e.preventDefault();
        setIsShortcutsModalOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onRunDemo, onFocusUpload, onExportCsv, onClearSelection]);

  return {
    isShortcutsModalOpen,
    setIsShortcutsModalOpen,
  };
}
