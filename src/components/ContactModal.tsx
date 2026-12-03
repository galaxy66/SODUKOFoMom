import React, { useState } from 'react';
import { CheckCircle2, Mail, Send, X } from 'lucide-react';
import type { ThemeId } from '../types/sudoku';

interface ContactModalProps {
  theme: ThemeId;
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ theme, onClose }) => {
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
      setError('Please enter a short title (at least 2 characters).');
      return;
    }
    if (cleanMessage.length < 5) {
      setError('Please enter a message (at least 5 characters).');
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
        throw new Error(data.error || 'Could not send message right now.');
      }

      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'You appear to be offline. Please try again when connected.'
      );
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
                className="font-display text-lg font-bold tracking-tight"
              >
                Contact Me
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Send feedback or report an issue privately.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact form"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {sent ? (
          <div className="mt-6 space-y-5">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <div className="text-sm">
                <p className="font-semibold">Message sent</p>
                <p className="mt-0.5 text-xs opacity-85">
                  Thank you for reaching out. Your note has been delivered.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`w-full min-h-[44px] rounded-xl text-sm font-semibold cursor-pointer ${
                isPlayful
                  ? 'bg-orange-500 hover:bg-orange-600 text-white'
                  : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
              }`}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="contact-title"
                className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
              >
                Title
              </label>
              <input
                id="contact-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={140}
                required
                placeholder="Subject or feedback title"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold mb-1.5 text-slate-700 dark:text-slate-300"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                maxLength={4000}
                required
                placeholder="Write your message..."
                className="w-full px-3.5 py-2.5 rounded-xl text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="min-h-[44px] px-4 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-colors ${
                  isPlayful
                    ? 'bg-orange-500 hover:bg-orange-600 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 text-white dark:text-slate-950'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Submit'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
