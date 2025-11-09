"use client";

import { useCallback, useRef, useState } from "react";

interface Props {
  label: string;
  accept?: string;
  onFile: (file: File) => void;
}

export default function FileDrop({ label, accept, onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const onChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
  }, [onFile]);

  return (
    <div className="card" onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
         onDragLeave={() => setDragOver(false)} onDrop={(e) => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files?.[0]; if (f) onFile(f); }}>
      <div className="label">{label}</div>
      <div className="small">Drag & drop or choose a file (.xlsx or .csv)</div>
      <div style={{ marginTop: 8 }}>
        <button className="button secondary" onClick={() => inputRef.current?.click()}>{dragOver ? "Release to upload" : "Choose File"}</button>
        <input ref={inputRef} type="file" className="sr-only" accept={accept} onChange={onChange} />
      </div>
    </div>
  );
}
