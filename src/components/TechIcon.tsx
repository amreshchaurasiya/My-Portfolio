import {
  AudioWaveform,
  BookOpenText,
  Box,
  BrainCircuit,
  Code2,
  Cpu,
  Database,
  FileCode2,
  Film,
  GitBranch,
  Globe,
  Layers,
  Server,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { TechIconKey } from '../data/portfolioData';

interface TechIconProps {
  icon: TechIconKey;
  className?: string;
}

export function TechIcon({ icon, className = 'w-5 h-5' }: TechIconProps) {
  switch (icon) {
    case 'java':
      return <CoffeeIcon className={className} />;
    case 'python':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.5c-4.4 0-4.1 1.9-4.1 1.9v2h4.2v.6H6.2S3.5 6.7 3.5 11.1c0 4.4 2.4 4.2 2.4 4.2h1.4v-2s-.1-2.4 2.4-2.4h4.1s2.3 0 2.3-2.2V4.8s.3-2.3-4.1-2.3Zm-2.1 1.3a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5Z"
            fill="#3776AB"
          />
          <path
            d="M12 21.5c4.4 0 4.1-1.9 4.1-1.9v-2h-4.2v-.6h5.9s2.7.3 2.7-4.1c0-4.4-2.4-4.2-2.4-4.2h-1.4v2s.1 2.4-2.4 2.4h-4.1s-2.3 0-2.3 2.2v3.9s-.3 2.3 4.1 2.3Zm2.1-1.3a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z"
            fill="#FFD43B"
          />
        </svg>
      );
    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#F7DF1E" />
          <path
            d="M13.5 16.9c.4.7.9 1.2 1.8 1.2.8 0 1.3-.4 1.3-.9 0-.6-.5-.9-1.4-1.3l-.5-.2c-1.4-.6-2.3-1.3-2.3-2.9 0-1.4 1.1-2.5 2.8-2.5 1.2 0 2.1.4 2.7 1.5l-1.5.9c-.3-.6-.7-.8-1.2-.8-.6 0-.9.3-.9.8 0 .5.3.8 1.2 1.2l.5.2c1.6.7 2.6 1.4 2.6 3 0 1.7-1.4 2.7-3.2 2.7-1.8 0-2.9-.8-3.5-2l1.6-.9Zm-6.6.2c.3.5.6.9 1.3.9.6 0 1-.2 1-1.2v-6.4h1.9v6.5c0 2-1.2 2.9-2.9 2.9-1.5 0-2.4-.8-2.9-1.7l1.6-1Z"
            fill="#111827"
          />
        </svg>
      );
    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
          <path
            d="M13.3 12.1H10.9v7.2H9.1v-7.2H6.7v-1.6h6.6v1.6Zm5.9 5.1c0 1.5-1.1 2.3-2.8 2.3-1.1 0-2.1-.3-2.8-.9v-1.8c.7.6 1.6 1 2.6 1 .9 0 1.3-.3 1.3-.8 0-.5-.4-.8-1.4-1.2-1.4-.6-2.3-1.2-2.3-2.5 0-1.4 1.1-2.3 2.7-2.3.9 0 1.7.2 2.3.6v1.7c-.6-.4-1.3-.7-2.1-.7-.8 0-1.2.3-1.2.7 0 .5.3.7 1.3 1.1 1.5.6 2.4 1.3 2.4 2.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'html5':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#E34F26" />
          <path
            d="M12 19.4l5.2-1.4 1.2-13.2H12v14.6Z"
            fill="#EF652A"
          />
          <path
            d="M12 10.6H9.3l-.2-2.1H12V6.4H7l.6 6.2H12v-2Zm0 5.4l-2.3-.6-.1-1.6H7.5l.3 3.2 4.2 1.2V16Z"
            fill="#EBEBEB"
          />
          <path
            d="M12 10.6v2h2.5l-.2 2.8-2.3.6v2.1l4.2-1.2.6-6.3H12Zm0-4.2v2.1h4.8l.2-2.1H12Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'css3':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M4 3h16l-1.5 16.2L12 21l-6.5-1.8L4 3Z" fill="#1572B6" />
          <path d="M12 19.4l5.2-1.4 1.2-13.2H12v14.6Z" fill="#33A9DC" />
          <path
            d="M12 10.6H9.1l-.2-2H12V6.5H6.8l.6 6.1H12v-2Zm0 5.4l-2.3-.6-.1-1.6H7.5l.3 3.2 4.2 1.2V16Z"
            fill="#EBEBEB"
          />
          <path
            d="M12 10.6v2h2.4l-.2 2.8-2.2.6v2.1l4.1-1.2.7-6.3H12Zm0-4.1v2.1h4.8l.2-2.1H12Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'react':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(60 12 12)"
            stroke="#61DAFB"
            strokeWidth="1.4"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(120 12 12)"
            stroke="#61DAFB"
            strokeWidth="1.4"
          />
        </svg>
      );
    case 'vite':
      return <Zap className={`${className} text-[#FF9900]`} aria-hidden="true" />;
    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.8 1.9 1.4 1 1 2.1 2.1 4.6 2.1 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.8-1.9-1.4-1-1-2.1-2.1-4.6-2.1ZM7 12c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.8 1.9 1.4 1 1 2.1 2.1 4.6 2.1 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.8-1.9-1.4-1-1-2.1-2.1-4.6-2.1Z"
            fill="#38BDF8"
          />
        </svg>
      );
    case 'nodejs':
      return <Box className={`${className} text-[#5FA04E]`} aria-hidden="true" />;
    case 'express':
      return <Server className={`${className} text-[#CBD5E1]`} aria-hidden="true" />;
    case 'flask':
      return <Terminal className={`${className} text-[#38BDF8]`} aria-hidden="true" />;
    case 'django':
      return <Layers className={`${className} text-[#10B981]`} aria-hidden="true" />;
    case 'fastapi':
      return <Zap className={`${className} text-[#14B8A6]`} aria-hidden="true" />;
    case 'mongodb':
      return <Database className={`${className} text-[#47A248]`} aria-hidden="true" />;
    case 'mysql':
      return <Database className={`${className} text-[#1479C9]`} aria-hidden="true" />;
    case 'postgresql':
      return <Database className={`${className} text-[#60A5FA]`} aria-hidden="true" />;
    case 'sqlite':
      return <Database className={`${className} text-[#93C5FD]`} aria-hidden="true" />;
    case 'supabase':
      return <Zap className={`${className} text-[#3ECF8E]`} aria-hidden="true" />;
    case 'git':
      return <GitBranch className={`${className} text-[#F05032]`} aria-hidden="true" />;
    case 'github':
      return <Code2 className={`${className} text-slate-800 dark:text-[#F8FAFC]`} aria-hidden="true" />;
    case 'netlify':
      return <Globe className={`${className} text-[#00C7B7]`} aria-hidden="true" />;
    case 'ffmpeg':
      return <Film className={`${className} text-[#22C55E]`} aria-hidden="true" />;
    case 'pyodide':
      return <FileCode2 className={`${className} text-[#FF9900]`} aria-hidden="true" />;
    case 'nlp':
      return <BookOpenText className={`${className} text-[#1479C9]`} aria-hidden="true" />;
    case 'llm':
      return <Sparkles className={`${className} text-[#FF9900]`} aria-hidden="true" />;
    case 'speech':
      return <AudioWaveform className={`${className} text-[#38BDF8]`} aria-hidden="true" />;
    case 'ai-app':
      return <BrainCircuit className={`${className} text-[#1479C9]`} aria-hidden="true" />;
    default:
      return <Cpu className={`${className} text-[#1479C9]`} aria-hidden="true" />;
  }
}

function CoffeeIcon({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 10h10v4.5a4.5 4.5 0 0 1-4.5 4.5h-1A4.5 4.5 0 0 1 5 14.5V10Zm10 1h2a2 2 0 0 1 0 4h-2"
        stroke="#F89820"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 6.5c0-1 .8-1.5.8-2.5M12 6.5c0-1 .8-1.5.8-2.5M4 21h12"
        stroke="#5382A1"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
