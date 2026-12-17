import React, { useState } from 'react';
import { CheckCircle2, Mail, Send, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { ThemeId } from '../types/sudoku';

interface ContactModalProps {
  theme: ThemeId;
  t: Translations;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ theme, t, onClose }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const isPlayful = theme === 'playful';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    const cleanMessage = message.trim();

    if (cleanTitle.length < 2) {
      setError(t.contact.errShortTitle);
      return;
    }
    if (cleanMessage.length < 5) {
      setError(t.contact.errShortMessage);
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: cleanTitle, message: cleanMessage }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        throw new Error(data.error || t.contact.errOffline);
      }

      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.contact.errOffline);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
    >
      <div
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border ${
          isPlayful
            ? 'bg-[#FFFDF7] border-teal-200 text-slate-900'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100'
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isPlayful
                  ? 'bg-orange-100 text-orange-600'
                  : 'bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
              }`}
            >
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="contact-dialog-title"
                className="font-display text-xl font-bold tracking-tight"
              >
                {t.contact.heading}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {t.contact.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.contact.cancel}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <div className="text-base">
                <p className="font-semibold">{t.contact.sentTitle}</p>
                <p className="mt-0.5 text-sm opacity-85">{t.contact.sentBody}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.contact.done}
              title={t.contact.done}
              className="w-full min-h-[46px] rounded-xl text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer bg-[var(--accent)] text-[var(--accent-fg)] hover:opacity-90 transition-opacity"
            >
              <CheckCircle2 className="w-5 h-5 md:w-4 md:h-4 shrink-0" />
              <span className="hidden md:inline">{t.contact.done}</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="contact-title"
                className="block text-sm font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
              >
                {t.contact.titleLabel}
              </label>
              <input
                id="contact-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={140}
                required
                placeholder={t.contact.titlePlaceholder}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl text-base border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-sm font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
              >
                {t.contact.messageLabel}
              </label>
              <textarea
                id="contact-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={4000}
                required
                placeholder={t.contact.messagePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl text-base border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-y"
              />
            </div>

            {error && (
              <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                aria-label={t.contact.cancel}
                title={t.contact.cancel}
                className="min-h-[46px] min-w-[46px] px-3.5 md:px-4 py-2 rounded-xl text-base font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4 shrink-0" />
                <span className="hidden md:inline">{t.contact.cancel}</span>
              </button>
              <button
                type="submit"
                disabled={submitting}
                aria-label={submitting ? t.contact.sending : t.contact.submit}
                title={submitting ? t.contact.sending : t.contact.submit}
                className="min-h-[46px] min-w-[46px] px-4 md:px-5 py-2 rounded-xl text-base font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 transition-opacity hover:opacity-90 bg-[var(--accent)] text-[var(--accent-fg)]"
              >
                <Send className="w-4 h-4 rtl:rotate-180 shrink-0" />
                <span className="hidden md:inline">
                  {submitting ? t.contact.sending : t.contact.submit}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
