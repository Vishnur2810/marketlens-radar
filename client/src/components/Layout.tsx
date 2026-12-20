import { CompanyLogo } from './CompanyLogo';
import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  Menu,
  FileDown,
  GitCompareArrows,
  KeyRound,
  Lightbulb,
  Radar,
  Search,
  Tags,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import { Competitor } from '../types';
import { ThemeMode, ThemeToggle } from './ThemeToggle';

type GlassMode = 'clear' | 'regular' | 'tinted';

const primaryDockItems = [
  { to: '/dashboard', label: 'Dashboard', icon: BarChart3, shortcut: '1' },
  { to: '/competitors', label: 'Competitors', icon: Building2, shortcut: '2' },
  { to: '/compare', label: 'Compare', icon: GitCompareArrows, shortcut: '3' },
  { to: '/research', label: 'Research', icon: BookOpen, shortcut: '4' },
];

const secondaryMenuItems = [
  { to: '/opportunities', label: 'Opportunities', desc: 'Market gaps & service ideas', icon: Lightbulb },
  { to: '/categories', label: 'Categories', desc: 'Industries, services & stacks', icon: Tags },
  { to: '/reports', label: 'Reports & Export', desc: 'CSV & PDF intelligence decks', icon: FileDown },
];

const allRoutes = [
  ...primaryDockItems.map((i) => ({ to: i.to, label: i.label, desc: 'Primary view', icon: i.icon })),
  ...secondaryMenuItems,
];

export function Layout({ children }: { children: ReactNode }) {
  const [glassMode, setGlassMode] = useState<GlassMode>(() => {
    const saved = window.localStorage.getItem('marketlens-glass');
    return saved === 'clear' || saved === 'regular' || saved === 'tinted' ? saved : 'regular';
  });
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiProvider, setAiProvider] = useState<string>(
    () => window.localStorage.getItem('marketlens-ai-provider') || 'auto'
  );
  const [aiKeyInput, setAiKeyInput] = useState<string>(
    () => window.localStorage.getItem('marketlens-ai-key') || ''
  );
  const [hasServerAiKey, setHasServerAiKey] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = window.localStorage.getItem('marketlens-theme');
    return saved === 'light' || saved === 'dark' || saved === 'umber' ? saved : 'dark';
  });
  const [moreOpen, setMoreOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');
  const [quickCompetitors, setQuickCompetitors] = useState<Competitor[]>([]);
  const moreRef = useRef<HTMLDivElement>(null);
  const spotlightInputRef = useRef<HTMLInputElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.setAttribute('data-glass', glassMode);
    window.localStorage.setItem('marketlens-glass', glassMode);
  }, [glassMode]);

  useEffect(() => {
    api
      .getAiStatus()
      .then((res) => setHasServerAiKey(res.serverKeyConfigured))
      .catch(() => {});
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('marketlens-theme', theme);
  }, [theme]);

  useEffect(() => {
    setMoreOpen(false);
    setSpotlightOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSpotlightOpen(false);
        setMoreOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!spotlightOpen) {
      setSpotlightQuery('');
      return;
    }
    setTimeout(() => spotlightInputRef.current?.focus(), 20);
    if (quickCompetitors.length === 0) {
      api
        .listCompetitors({ limit: 40, sortBy: 'name', sortOrder: 'asc' })
        .then((res) => setQuickCompetitors(res.data))
        .catch(() => {
          /* ignore spotlight preload failures */
        });
    }
  }, [spotlightOpen, quickCompetitors.length]);

  useEffect(() => {
    if (!moreOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [moreOpen]);

  const filteredRoutes = useMemo(() => {
    const q = spotlightQuery.trim().toLowerCase();
    if (!q) return allRoutes;
    return allRoutes.filter(
      (r) => r.label.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q)
    );
  }, [spotlightQuery]);

  const filteredCompetitors = useMemo(() => {
    const q = spotlightQuery.trim().toLowerCase();
    const list = q
      ? quickCompetitors.filter(
          (c) =>
            c.name.toLowerCase().includes(q) ||
            c.industry?.name.toLowerCase().includes(q) ||
            (c.location || '').toLowerCase().includes(q)
        )
      : quickCompetitors.slice(0, 4);
    return list.slice(0, 5);
  }, [quickCompetitors, spotlightQuery]);

  return (
    <div className="relative min-h-screen flex flex-col text-white z-10">
      <div className="prototype shell"><header>
<Link to="/" className="brand"><svg viewBox="0 0 36 36" fill="#ff3998">{Array.from({length:12},(_,i)=><rect key={i} x="16" y="0" width="4" height="12" rx="1" transform={'rotate('+i*30+' 18 18)'}/>)}</svg>MarketLens</Link>
<nav>{[['/','Radar'],['/competitors','Directory'],['/compare','Compare'],['/research','Notebook']].map(([to,label])=><NavLink key={to} className={({isActive})=>isActive?'on':''} to={to}>{label}</NavLink>)}</nav>
<div className="right"><button aria-label="Search" onClick={()=>setSpotlightOpen(true)}><Search/></button><Link title="Reports and exports" to="/reports"><FileDown/></Link>
<div ref={moreRef}><button aria-label="Workspace menu" aria-expanded={moreOpen} onClick={()=>setMoreOpen(!moreOpen)}><Menu/></button>
{moreOpen&&<div className="fly"><Link to="/"><Radar/>Radar</Link>{[primaryDockItems[0],...secondaryMenuItems].map(({to,label,icon:Icon})=><Link key={to} to={to}>{<Icon/>}{label}</Link>)}
<button onClick={()=>{setAiModalOpen(true);setMoreOpen(false)}}><KeyRound/>AI key {hasServerAiKey?'(configured)':''}</button>
<ThemeToggle theme={theme} onChange={setTheme}/><select aria-label="Glass density" value={glassMode} onChange={e=>setGlassMode(e.target.value as GlassMode)}>{['clear','regular','tinted'].map(v=><option key={v} value={v}>{v} glass</option>)}</select></div>}</div></div>
</header></div>
<div className={location.pathname==='/'?'':'max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-8'}>{children}</div>
      {/* Spotlight Smoked-Glass Command Palette (Cmd/Ctrl + K) */}
      {spotlightOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/55 backdrop-blur-sm"
          onClick={() => setSpotlightOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl smoked-dock overflow-hidden animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/15">
              <Search className="w-4 h-4 text-white/70 shrink-0" />
              <input
                ref={spotlightInputRef}
                type="text"
                value={spotlightQuery}
                onChange={(e) => setSpotlightQuery(e.target.value)}
                placeholder="Search companies, industries, or workspace views..."
                className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSpotlightOpen(false)}
                className="rounded-lg bg-white/10 px-2.5 py-1 text-[10.5px] font-mono text-white/75 hover:bg-white/20"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[360px] overflow-y-auto p-3 space-y-4">
              {filteredCompetitors.length > 0 && (
                <div>
                  <div className="px-2.5 pb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-stone-300">
                    Tracked Companies
                  </div>
                  <div className="space-y-1">
                    {filteredCompetitors.map((comp) => (
                      <button
                        key={comp.id}
                        type="button"
                        onClick={() => {
                          navigate(`/competitors/${comp.id}`);
                          setSpotlightOpen(false);
                        }}
                        className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CompanyLogo name={comp.name} websiteUrl={comp.websiteUrl} size="sm" />
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium text-white truncate">
                              {comp.name}
                            </div>
                            <div className="text-[11px] text-white/60 truncate">
                              {comp.industry?.name}
                              {comp.location ? ` · ${comp.location}` : ''}
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-white/50 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredRoutes.length > 0 && (
                <div>
                  <div className="px-2.5 pb-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-stone-300">
                    Workspace Views
                  </div>
                  <div className="space-y-1">
                    {filteredRoutes.map(({ to, label, desc, icon: Icon }) => (
                      <button
                        key={to}
                        type="button"
                        onClick={() => {
                          navigate(to);
                          setSpotlightOpen(false);
                        }}
                        className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4 text-white/85" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[13px] font-medium text-white">{label}</div>
                            <div className="text-[11px] text-white/60 truncate">{desc}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-white/50 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredCompetitors.length === 0 && filteredRoutes.length === 0 && (
                <div className="py-8 text-center text-xs text-white/60">
                  No matching companies or views for "{spotlightQuery}".
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Free AI API Key Setup Modal */}
      {aiModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setAiModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bento-surface p-6 space-y-4 animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Real-Time AI Engine</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Paste a free API key to analyze any live company website with AI. Stored only in your browser.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAiModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Close AI settings"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Free AI Provider
                </label>
                <select
                  value={aiProvider}
                  onChange={(e) => setAiProvider(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option value="auto">Auto-detect from key</option>
                  <option value="gemini">Google Gemini 2.5 Flash (Free Tier)</option>
                  <option value="groq">Groq Llama 3.3 70B (Free Tier)</option>
                  <option value="openrouter">OpenRouter Free Models</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  API Key
                </label>
                <input
                  type="password"
                  value={aiKeyInput}
                  onChange={(e) => setAiKeyInput(e.target.value)}
                  placeholder="AIza... or gsk_... or sk-or-..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-900"
                />
              </div>

              <div className="rounded-xl bg-slate-100 p-3 text-xs text-slate-700 space-y-1">
                <div className="font-semibold text-slate-900">Get a free key in 30 seconds:</div>
                <div>
                  • Google Gemini:{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5e3ff5] underline font-medium"
                  >
                    aistudio.google.com/apikey
                  </a>
                </div>
                <div>
                  • Groq Cloud:{' '}
                  <a
                    href="https://console.groq.com/keys"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#5e3ff5] underline font-medium"
                  >
                    console.groq.com/keys
                  </a>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  setAiKeyInput('');
                  window.localStorage.removeItem('marketlens-ai-key');
                  window.localStorage.removeItem('marketlens-ai-provider');
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                Clear saved key
              </button>
              <button
                type="button"
                onClick={() => {
                  if (aiKeyInput.trim()) {
                    window.localStorage.setItem('marketlens-ai-key', aiKeyInput.trim());
                    window.localStorage.setItem('marketlens-ai-provider', aiProvider);
                  } else {
                    window.localStorage.removeItem('marketlens-ai-key');
                  }
                  setAiModalOpen(false);
                }}
                className="rounded-lg obsidian-pill px-4 py-2 text-xs font-medium"
              >
                Save AI Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
