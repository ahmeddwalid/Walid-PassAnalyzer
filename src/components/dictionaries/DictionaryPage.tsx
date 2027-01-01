import { useRef, useState } from 'react';
import {
  MAX_CUSTOM_DICTIONARIES,
  MAX_DICTIONARY_FILE_BYTES,
  MAX_DICTIONARY_WORDS,
} from '../../constants';
import { useDictionaries } from '../../contexts/DictionaryContext';
import { formatDateTime, formatNumber } from '../../lib/format';
import { DictionaryImportError } from '../../services/dictionaries';
import { WORD_LISTS } from '../../services/crypto';
import { Icon } from '../Icon';
import { PageHeader } from '../layout/PageHeader';
import { Callout } from '../ui/Callout';

type Message = { tone: 'success' | 'error'; text: string } | null;

export default function DictionaryPage() {
  const { dictionaries, addFromFile, addFromText, remove, toggle, clearAll } = useDictionaries();
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pasteName, setPasteName] = useState('');
  const [pasteText, setPasteText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setBusy(true);
    setMessage(null);
    try {
      const imported = await addFromFile(file);
      const duplicateText =
        imported.stats.duplicatesRemoved > 0
          ? ` ${formatNumber(imported.stats.duplicatesRemoved)} duplicate or empty entries were removed.`
          : '';
      setMessage({
        tone: 'success',
        text: `Added "${imported.dictionary.name}" with ${formatNumber(imported.stats.uniqueWords)} unique words.${duplicateText}`,
      });
    } catch (error) {
      setMessage({
        tone: 'error',
        text:
          error instanceof DictionaryImportError
            ? error.message
            : 'The dictionary could not be imported. No file contents were sent anywhere.',
      });
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handlePasteImport = () => {
    setMessage(null);
    try {
      const imported = addFromText(pasteText, pasteName || 'Pasted list');
      setMessage({
        tone: 'success',
        text: `Added "${imported.dictionary.name}" with ${formatNumber(imported.stats.uniqueWords)} unique words.`,
      });
      setPasteText('');
      setPasteName('');
    } catch (error) {
      setMessage({
        tone: 'error',
        text:
          error instanceof DictionaryImportError
            ? error.message
            : 'The pasted list could not be imported.',
      });
    }
  };

  const handleRemove = (id: string) => {
    if (confirmRemove !== id) {
      setConfirmRemove(id);
      return;
    }
    remove(id);
    setConfirmRemove(null);
    setMessage({ tone: 'success', text: 'List removed.' });
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearAll();
    setConfirmClear(false);
    setConfirmRemove(null);
    setMessage({ tone: 'success', text: 'All lists removed.' });
  };

  return (
    <div className="page page--dictionaries">
      <PageHeader
        icon="dictionary"
        title="Custom dictionaries"
        description="Add words that matter to you or your organization, such as product names or team terms, so the analyzer treats them as easy to guess."
      />

      <div className="two-col">
        <div className="two-col__main">
          <section className="block" aria-labelledby="import-title">
            <div className="block__head">
              <h2 id="import-title" className="section-title">
                Add a list
              </h2>
              <span className="block__meta num">
                {dictionaries.length} of {MAX_CUSTOM_DICTIONARIES} used
              </span>
            </div>

            <label
              className={`dropzone${dragging ? ' dropzone--active' : ''}`}
              htmlFor="dictionary-file"
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                void handleFile(event.dataTransfer.files[0] ?? null);
              }}
            >
              <input
                ref={fileInputRef}
                id="dictionary-file"
                type="file"
                accept=".json,.txt,application/json,text/plain"
                className="visually-hidden"
                onChange={(event) => void handleFile(event.target.files?.[0] ?? null)}
                disabled={busy}
              />
              <Icon name="upload" size={20} className="dropzone__icon" />
              <span className="dropzone__title">
                {busy ? 'Reading the file...' : 'Drop a file here, or click to choose one'}
              </span>
              <span className="dropzone__detail">
                A .txt file with one word per line, or JSON (an array, or an object with a{' '}
                <code>words</code> array). Up to{' '}
                {(MAX_DICTIONARY_FILE_BYTES / 1024 / 1024).toFixed(0)} MB and{' '}
                {formatNumber(MAX_DICTIONARY_WORDS)} words.
              </span>
            </label>

            <details className="disclosure">
              <summary>Paste a list instead</summary>
              <div className="disclosure__body">
                <div className="field">
                  <label className="field__label" htmlFor="paste-name">
                    Name
                  </label>
                  <input
                    id="paste-name"
                    className="input"
                    type="text"
                    maxLength={80}
                    value={pasteName}
                    onChange={(event) => setPasteName(event.target.value)}
                    placeholder="Support team terms"
                  />
                </div>
                <div className="field">
                  <label className="field__label" htmlFor="paste-words">
                    Words, one per line
                  </label>
                  <textarea
                    id="paste-words"
                    className="input textarea"
                    rows={7}
                    value={pasteText}
                    onChange={(event) => setPasteText(event.target.value)}
                    placeholder={'falcon\nnorthwind\nhelpdesk'}
                  />
                </div>
                <div>
                  <button
                    type="button"
                    className="button"
                    onClick={handlePasteImport}
                    disabled={
                      pasteText.trim().length === 0 ||
                      dictionaries.length >= MAX_CUSTOM_DICTIONARIES
                    }
                  >
                    Add list
                  </button>
                </div>
              </div>
            </details>

            <div aria-live="polite">
              {message ? (
                <Callout
                  tone={message.tone === 'success' ? 'positive' : 'danger'}
                  icon={message.tone === 'success' ? 'check' : 'alert'}
                  title={message.tone === 'success' ? undefined : 'Could not add the list'}
                >
                  {message.text}
                </Callout>
              ) : null}
            </div>
          </section>

          <section className="block" aria-labelledby="custom-dictionaries-title">
            <div className="block__head">
              <h2 id="custom-dictionaries-title" className="section-title">
                Your lists
              </h2>
              {dictionaries.length > 0 ? (
                <button
                  type="button"
                  className={`button button--small ${confirmClear ? 'button--danger' : 'button--quiet'}`}
                  onClick={handleClearAll}
                >
                  {confirmClear ? 'Remove all lists' : 'Clear all'}
                </button>
              ) : null}
            </div>

            {dictionaries.length === 0 ? (
              <p className="empty-note">
                No lists yet. The analyzer already knows common passwords, names and English words.
              </p>
            ) : (
              <ul className="list">
                {dictionaries.map((dictionary) => (
                  <li key={dictionary.id} className="list__row">
                    <label className="switch">
                      <input
                        type="checkbox"
                        role="switch"
                        checked={dictionary.enabled}
                        onChange={(event) => toggle(dictionary.id, event.target.checked)}
                      />
                      <span className="switch__track" aria-hidden="true" />
                      <span className="visually-hidden">Use {dictionary.name}</span>
                    </label>
                    <div className="list__text">
                      <h3 className="list__title">{dictionary.name}</h3>
                      <p className="list__meta num">
                        {formatNumber(dictionary.words.length)} words, added{' '}
                        {formatDateTime(dictionary.importedAt)}
                        {dictionary.enabled ? '' : ', turned off'}
                      </p>
                    </div>
                    <div className="list__actions">
                      {confirmRemove === dictionary.id ? (
                        <>
                          <button
                            type="button"
                            className="button button--small button--danger"
                            onClick={() => handleRemove(dictionary.id)}
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            className="button button--small button--quiet"
                            onClick={() => setConfirmRemove(null)}
                          >
                            Keep
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="icon-button icon-button--small"
                          onClick={() => handleRemove(dictionary.id)}
                          aria-label={`Remove ${dictionary.name}`}
                          title="Remove"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="field__hint">
              Lists that are turned on are used by the analyzer and can be picked as a passphrase
              word list.
            </p>
          </section>
        </div>

        <aside className="two-col__side">
          <section className="side-note">
            <h2 className="side-note__title">Kept in this tab only</h2>
            <p>
              Lists live in memory and are gone when you reload. They are never saved, uploaded or
              put in exported reports, and matched words are never displayed.
            </p>
          </section>

          <section className="side-note">
            <h2 className="side-note__title">How matching works</h2>
            <ul className="plain-list">
              <li>Words shorter than three characters are ignored.</li>
              <li>Matching ignores case, and the longest match at each position wins.</li>
              <li>Matches are fed back into the strength estimate, which lowers it.</li>
            </ul>
            <details className="disclosure">
              <summary>Performance</summary>
              <div className="disclosure__body">
                <p>
                  Each list is compiled once into an Aho-Corasick automaton, so checking a password
                  takes time in proportion to its length, not to the size of the list. Words are
                  normalized to NFC and lowercased; the original file is not kept.
                </p>
              </div>
            </details>
          </section>

          <section className="side-note">
            <h2 className="side-note__title">Built-in passphrase lists</h2>
            <ul className="plain-list">
              {Object.values(WORD_LISTS).map((list) => (
                <li key={list.id}>
                  <a href={list.source} target="_blank" rel="noopener noreferrer">
                    {list.name}
                  </a>
                  <span className="num">
                    , {formatNumber(list.size)} words, {list.bitsPerWord.toFixed(2)} bits each
                  </span>
                </li>
              ))}
            </ul>
            <p>These are used for passphrases only, not for analysis.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
