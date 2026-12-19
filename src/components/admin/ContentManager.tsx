'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import { Plus, Pencil, Search, Trash2, X, Eye } from 'lucide-react';
import { sections, type Section } from '@/app/admin/sections';
import * as actions from '@/app/admin/actions';
import DraggableList from './DraggableList';
import IconSelect from './IconSelect';

type Row = { id: string } & Record<string, string | null>;
type Field = {
  name: string; label: string; optional?: boolean; options?: string[];
  type?: 'file' | 'textarea' | 'url'; placeholder?: string;
};
type Editor = { mode: 'add' | 'edit' | 'delete'; row?: Row };

const image: Field = { name: 'imageFile', label: 'Image', type: 'file', optional: true };
const logo: Field = { name: 'iconFile', label: 'Logo', type: 'file', optional: true };
const description: Field = { name: 'description', label: 'Description', type: 'textarea' };
const fields: Record<Section, Field[]> = {
  Project: [
    { name: 'title', label: 'Project title' }, description,
    { name: "category", label: "Category", optional: true, placeholder: "Web development" },
    { name: 'techStack', label: 'Tech stack', placeholder: 'React, Tailwind, PostgreSQL' }, image,
    { name: 'demoUrl', label: 'Project URL', optional: true, type: 'url' },
    { name: 'githubUrl', label: 'GitHub URL', optional: true, type: 'url' },
  ],
  Certification: [
    { name: 'name', label: 'Credential name' },
    { name: 'issuer', label: 'Issuer' }, { name: 'date', label: 'Date' },
    { name: 'category', label: 'Category', options: ['certification', 'award'] },
    { name: 'url', label: 'Verification URL or credential ID', optional: true }, image,
  ],
  Experience: [
    { name: 'position', label: 'Position or degree' },
    { name: 'company', label: 'Company or institution' },
    { name: 'date', label: 'Date range', placeholder: 'Jan 2025 – Present' },
    { name: 'category', label: 'Category', options: ['professional', 'organization', 'education'] },
    { name: 'gpa', label: 'GPA or score', optional: true }, description, logo,
  ],
  Skill: [
    { name: 'name', label: 'Skill name' },
    { name: 'category', label: 'Category', options: ['OTHER SKILLS', 'OFFENSIVE SECURITY', 'DEFENSIVE SECURITY', 'INVESTIGATION & ANALYSIS'] },
  ],
  Tool: [{ name: 'name', label: "Tool name" }, { name: "category", label: "Category", optional: true, placeholder: "Automatic" }, logo],
};

function title(row: Row) { return row.title || row.name || row.position || ''; }
function subtitle(row: Row) {
  return [row.company, row.issuer, row.date, row.category, row.techStack].filter(Boolean).join(' · ');
}
function photo(row?: Row) {
  const src = row?.image || row?.icon;
  return src && /^(https?:|data:|\/)/.test(src) ? src : null;
}

function EditorDialog({ model, editor, preview, close }: {
  model: Section; editor: Editor; preview: boolean; close: (saved?: boolean) => void;
}) {
  const { row, mode } = editor;
  const ref = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [upload, setUpload] = useState('');
  const src = upload || photo(row);
  const action = preview ? 'View' : { add: 'Add', edit: 'Edit', delete: 'Delete' }[mode];

  useEffect(() => { ref.current?.showModal(); }, []);
  useEffect(() => () => { if (upload) URL.revokeObjectURL(upload); }, [upload]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview || busy) return;
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await actions.changeEntry(model, mode, data);
      close(true);
    } catch {
      setBusy(false);
      setError('Could not save. Check the fields and connection, then try again.');
    }
  }

  return (
    <dialog ref={ref} className="editor" aria-labelledby="editor-title"
      onCancel={event => { event.preventDefault(); if (!busy) close(); }}>
      <form onSubmit={submit}>
        <div className="page-bar">
          <h2 id="editor-title">{action} {sections[model].label}</h2>
          <button type="button" disabled={busy} aria-label="Close" onClick={() => close()}><X size={20} /></button>
        </div>
        {row && <input type="hidden" name="id" value={row.id} />}
        {mode === 'delete' ? <p>Remove <strong>{row && title(row)}</strong> from your portfolio? This cannot be undone.</p> :
          <fieldset disabled={preview || busy}>
            {fields[model].map(({ name, label, type, optional, placeholder, options }) => {
              const props = { name, required: !optional, defaultValue: row?.[name] || '', placeholder };
              return (
                <label key={name}>
                  {label}{optional && <small>Optional</small>}
                  {options ? (
                    <select {...props} defaultValue={row?.[name] || options[0]}>
                      {options.map(option => <option key={option} value={option}>{option[0] + option.slice(1).toLowerCase()}</option>)}
                    </select>
                  ) : type === 'textarea' ? <textarea {...props} rows={4} /> :
                    type === 'file' ? (
                      <span className="file-field">
                        {src && <Image src={src} alt="Preview" width={54} height={54} unoptimized />}
                        {!preview && <input type="file" name={name} accept="image/*" onChange={event => {
                          const file = event.target.files?.[0];
                          setUpload(file ? URL.createObjectURL(file) : '');
                        }} />}
                        {preview && !src && 'No image'}
                      </span>
                    ) : <input {...props} list={name === "category" ? "groups" : undefined} type={type || "text"} />}
                </label>
              );
            })}
            <datalist id="groups">{(model === "Tool" ? ["Security testing", "Network & monitoring", "Development & systems", "Other tools"] : ["Security", "Development", "Research"]).map(group => <option key={group} value={group} />)}</datalist>
            {model === 'Skill' && <IconSelect value={row?.icon} />}
          </fieldset>}
        {error && <p role="alert">{error}</p>}
        <footer>
          <button type="button" disabled={busy} onClick={() => close()}>{preview ? 'Close preview' : 'Cancel'}</button>
          {!preview && <button className={mode === 'delete' ? 'solid danger' : 'solid'} disabled={busy}>
            {busy ? 'Saving…' : mode === 'delete' ? 'Delete' : 'Save changes'}
          </button>}
        </footer>
      </form>
    </dialog>
  );
}

export default function ContentManager({ model, rows, preview, initialId }: {
  model: Section; rows: Row[]; preview: boolean; initialId?: string;
}) {
  const section = sections[model];
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [editor, setEditor] = useState<Editor | null>(() => {
    const row = rows.find(item => item.id === initialId);
    return row ? { mode: 'edit', row } : null;
  });
  const term = query.trim().toLowerCase();
  const results = term ? rows.filter(row => (title(row) + ' ' + subtitle(row)).toLowerCase().includes(term)) : rows;

  function renderItem(row: Row) {
    const src = photo(row);
    return (
      <>
        <span className="thumbnail">
          {src ? <Image src={src} alt="" width={46} height={46} unoptimized /> : <section.icon size={21} />}
        </span>
        <button className="row-name" onClick={() => setEditor({ mode: 'edit', row })}>
          {title(row)}{subtitle(row) && <small>{subtitle(row)}</small>}
        </button>
        <div className="row-actions">
          <button aria-label={(preview ? 'View ' : 'Edit ') + title(row)} onClick={() => setEditor({ mode: 'edit', row })}>
            {preview ? <Eye size={17} /> : <Pencil size={17} />}
          </button>
          {!preview && <button aria-label={'Delete ' + title(row)} onClick={() => setEditor({ mode: 'delete', row })}><Trash2 size={17} /></button>}
        </div>
      </>
    );
  }

  return (
    <>
      <div className="page-bar">
        <h1>{section.title}</h1>
        {!preview && <button className="solid" onClick={() => setEditor({ mode: 'add' })}><Plus size={17} />Add {section.label}</button>}
      </div>
      {preview && <p className="notice">Read-only preview · Database not connected</p>}
      <div className="panel">
        <div className="list-tools">
          <label><Search size={17} /><input type="search" aria-label="Search" placeholder={'Search ' + section.title.toLowerCase()}
            value={query} onChange={event => setQuery(event.target.value)} /></label>
          <span>{results.length} of {rows.length}{!preview && !term && ' · Drag or use arrows'}</span>
        </div>
        {message && <p role="status">{message}</p>}
        {!results.length ? <p className="empty">{term ? 'No matches found.' : 'No entries yet.'}</p> :
          term || preview ? results.map(row => <div className="item-row" key={row.id}>{renderItem(row)}</div>) :
            <DraggableList items={rows} model={model} renderItem={renderItem} />}
      </div>
      {editor && <EditorDialog model={model} editor={editor} preview={preview} close={saved => {
        if (saved) {
          setQuery('');
          setMessage(editor.mode === 'delete' ? 'Entry deleted.' : 'Changes saved.');
        }
        if (initialId) window.history.replaceState(null, '', section.path);
        setEditor(null);
      }} />}
    </>
  );
}
