import React, { useState, useRef, useEffect } from 'react';
import { Check, Pencil, X } from 'lucide-react';

interface EditableTitleProps {
  value: string;
  onSave: (newValue: string) => void;
  className?: string;
  inputClassName?: string;
  as?: 'h1' | 'h2' | 'h3' | 'span';
  placeholder?: string;
}

export const EditableTitle: React.FC<EditableTitleProps> = ({
  value,
  onSave,
  className = '',
  inputClassName = '',
  as = 'h2',
  placeholder,
}) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const commit = () => {
    onSave(draft.trim());
    setEditing(false);
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  if (editing) {
    return (
      <span className="inline-flex items-center gap-1.5 max-w-full">
        <input
          ref={inputRef}
          type="text"
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') cancel();
          }}
          className={`rounded-md border border-blue-400 bg-white px-2 py-0.5 text-slate-900 shadow-xs outline-none focus:ring-2 focus:ring-blue-500/30 ${inputClassName}`}
        />
        <button
          type="button"
          onClick={commit}
          className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
          title="Save"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={cancel}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          title="Cancel"
        >
          <X className="h-4 w-4" />
        </button>
      </span>
    );
  }

  const Tag = as;
  return (
    <span className="group inline-flex items-center gap-1.5 max-w-full">
      <Tag
        className={`cursor-pointer ${className}`}
        onDoubleClick={() => setEditing(true)}
        title="Double-click or click pencil to rename"
      >
        {value}
      </Tag>
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="no-print shrink-0 rounded p-1 text-slate-400 opacity-70 transition-opacity hover:bg-slate-100 hover:text-slate-700 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
        title="Rename"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>
    </span>
  );
};
