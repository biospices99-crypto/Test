import { useState } from 'react';
import { ClipboardCopy, Download, Trash2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { useSession } from '../state/SessionContext';
import { clearLog, readLog, toCsv, type VisitorRecord } from '../data/visitorLog';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { formatTime } from '../data/format';
import { Panel } from '../components/ui/Panel';

export function AdminPage() {
  const { t } = useLanguage();
  const { resetSession } = useSession();
  const [records, setRecords] = useState<VisitorRecord[]>(readLog);
  const [confirm, setConfirm] = useState(false);
  const [copied, setCopied] = useState(false);

  const best = records
    .filter((r) => r.labs.length === 4 && r.seconds > 0)
    .sort((a, b) => a.seconds - b.seconds || b.points - a.points)
    .slice(0, 10);

  const csv = () => '﻿' + toCsv(records);

  const download = () => {
    const url = URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'molecular-lab-visitors.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const copy = () => {
    void navigator.clipboard?.writeText(csv()).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <section className="mx-auto max-w-5xl px-4 pt-8 sm:px-6" data-testid="admin">
      <h1 className="text-3xl font-bold">{t('admin.title')}</h1>
      <p className="mt-1 text-ink-muted" data-testid="admin-count">
        {t('admin.count', { n: records.length })}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={download} disabled={!records.length} icon={<Download className="h-5 w-5" aria-hidden />}>
          {t('admin.download')}
        </Button>
        <Button variant="secondary" onClick={copy} disabled={!records.length} icon={<ClipboardCopy className="h-5 w-5" aria-hidden />}>
          {copied ? t('admin.copied') : t('admin.copy')}
        </Button>
        <Button variant="ghost" onClick={() => setConfirm(true)} disabled={!records.length} icon={<Trash2 className="h-5 w-5" aria-hidden />}>
          {t('admin.clear')}
        </Button>
        <Button variant="ghost" onClick={resetSession}>
          {t('admin.back')}
        </Button>
      </div>

      {best.length > 0 && (
        <Panel className="mt-5" data-testid="leaderboard">
          <h2 className="text-xl font-bold">{t('admin.best')}</h2>
          <ol className="mt-3 space-y-1">
            {best.map((r, i) => (
              <li key={r.id} className="flex items-center gap-3 rounded-lg bg-white/5 px-3 py-2">
                <span className="sci w-6 font-bold text-gold">{i + 1}</span>
                <span className="flex-1 truncate">{r.name || t('admin.anonymous')}</span>
                <span className="sci text-sm text-ink-muted">{r.points}</span>
                <span className="sci font-bold">{formatTime(r.seconds)}</span>
              </li>
            ))}
          </ol>
        </Panel>
      )}

      <Panel className="mt-5 overflow-x-auto !p-0">
        {records.length === 0 ? (
          <p className="p-6 text-center text-ink-muted">{t('admin.empty')}</p>
        ) : (
          <table className="w-full min-w-[34rem] text-start">
            <thead className="text-sm text-ink-muted">
              <tr>
                {(['name', 'field', 'labs', 'points', 'duration', 'time'] as const).map((k) => (
                  <th key={k} className="p-3 text-start font-medium">
                    {t(`admin.${k}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...records].reverse().map((r) => (
                <tr key={r.id} className="border-t border-gold/15">
                  <td className="p-3">{r.name || t('admin.anonymous')}</td>
                  <td className="p-3">{r.field}</td>
                  <td className="sci p-3">{r.labs.length}/4</td>
                  <td className="sci p-3">{r.points}</td>
                  <td className="sci p-3">{r.seconds ? formatTime(r.seconds) : '–'}</td>
                  <td className="sci p-3 text-sm text-ink-muted">{new Date(r.at).toLocaleString('en-GB')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>

      <Dialog
        open={confirm}
        title={t('admin.clear')}
        onClose={() => setConfirm(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => setConfirm(false)}>
              {t('admin.no')}
            </Button>
            <Button
              onClick={() => {
                clearLog();
                setRecords([]);
                setConfirm(false);
              }}
            >
              {t('admin.yes')}
            </Button>
          </>
        }
      >
        {t('admin.clearConfirm')}
      </Dialog>
    </section>
  );
}
