import { useState, useEffect, type ReactNode } from 'react';
import { ArrowUpRight, Download, Sparkles } from 'lucide-react';
export let es = false;
export function setLang(next: boolean) {
  es = next;
  document.documentElement.lang = es ? 'es-CL' : 'en';
}
export function t(s: string) {
  const [a, b] = s.split('|');
  return es && b ? b : a;
}
export const num = (n: number, d = 0) =>
  n.toLocaleString(es ? 'es-CL' : 'en-US', {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
export const go = (route: string) => {
  location.hash = route;
  window.scrollTo(0, 0);
};
export function download(file: string, body: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([body], { type: 'text/plain;charset=utf-8' }),
  );
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function Export({
  body,
  file = 'chile-emplea.txt',
  label = 'Download|Descargar',
}: {
  body: string;
  file?: string;
  label?: string;
}) {
  return (
    <button className="btn outline" onClick={() => download(file, body)}>
      <Download />
      {t(label)}
    </button>
  );
}
export function Intro({
  label,
  title,
  desc,
}: {
  label: string;
  title: string;
  desc: string;
}) {
  return (
    <div className="intro">
      <div className="eyebrow">{t(label)}</div>
      <h1>{t(title)}</h1>
      <p>{t(desc)}</p>
    </div>
  );
}
export function External({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      className="external"
      target="_blank"
      rel="noopener noreferrer"
      href={href}
    >
      {children} <ArrowUpRight size={16} />
    </a>
  );
}
export const omil = 'https://sence.gob.cl/personas/omil';
export function useAssistant() {
  const [online, enable] = useState(false),
    [pending, wait] = useState(false);
  useEffect(() => {
    if (location.protocol !== 'file:')
      fetch('/status')
        .then((r) => r.json())
        .then((r) => enable(!!r.enabled))
        .catch(() => {});
  }, []);
  async function ask(prompt: string) {
    if (!online || pending) return '';
    wait(true);
    try {
      const r = await fetch('/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
        signal: AbortSignal.timeout(65000),
      });
      return r.ok ? ((await r.json()).answer as string) : '';
    } catch {
      return '';
    } finally {
      wait(false);
    }
  }
  return { ask, online, pending };
}
export const hosted =
  location.protocol !== 'file:' &&
  !['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname);
export function Privacy() {
  return hosted ? (
    <small className="aiPrivacy">
      {t(
        'Vercel sends AI requests to NVIDIA, which may keep them to improve its models. Omit private details.|Vercel envía las consultas a NVIDIA, que puede conservarlas para mejorar sus modelos. Omite datos privados.',
      )}
    </small>
  ) : null;
}
export function Mode({ online }: { online: boolean }) {
  return (
    <span className="mode">
      <Sparkles size={16} />
      {online
        ? hosted
          ? t('Cloud AI|IA en la nube')
          : t('On-device AI|IA en tu equipo')
        : t('Guided mode · no AI|Modo guiado · sin IA')}
    </span>
  );
}
