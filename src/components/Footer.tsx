'use client';

import { useState } from 'react';
import { excludedUsageKey } from '../lib/usage';

const Footer = () => {
  const [excluded, setExcluded] = useState<boolean | null>(null);
  const [error, setError] = useState(false);
  return (
  <footer className="w-full border-t border-slate-200 bg-white py-3">
    <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-2">
      <span className="font-mono text-[10px] uppercase tracking-tighter text-slate-400">© 2026 Nornia Tools Artisan Edition</span>
      <div className="flex gap-8 font-mono text-[10px] uppercase tracking-tighter text-slate-400">
        <details onToggle={(event) => {
          if (!event.currentTarget.open) return;
          try { setExcluded(localStorage.getItem(excludedUsageKey) === '1'); }
          catch { setError(true); }
        }} className="normal-case tracking-normal">
          <summary className="cursor-pointer">使用统计与隐私</summary>
          <p className="my-2 max-w-xs">仅统计工具使用次数，使用随机浏览器标识去重，不发送工具内的输入或结果。统计保留 30 天。</p>
          <label className="flex items-center gap-1">
            <input type="checkbox" disabled={excluded === null || error} checked={excluded ?? false} onChange={(event) => {
              try {
                localStorage.setItem(excludedUsageKey, event.target.checked ? '1' : '0');
                setExcluded(event.target.checked);
              } catch { setError(true); }
            }} />
            排除本浏览器的使用
          </label>
          {error && <p role="status">当前浏览器无法保存设置。</p>}
        </details>
        <span>Terms of Service</span>
        <span>Changelog</span>
      </div>
    </div>
  </footer>
  );
};

export default Footer;
