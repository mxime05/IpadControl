import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { extractDominantColor } from "@/lib/extract-color";
import {
  Mic, Video, Music, MessageSquare, Gamepad2, Camera, Headphones, Image as ImageIcon,
  Lightbulb, Volume2, Power, Star, Heart, Play, Pause, SkipForward, Bell, Settings,
  Zap, Flame, Coffee, Phone, Mail, Cloud, Trash2, Plus, X, ChevronLeft, ChevronRight,
  Upload,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aether Deck — Stream Deck Console" },
      { name: "description", content: "A modern, tactile control deck. Add, edit and organize action keys across multiple pages." },
      { property: "og:title", content: "Aether Deck — Stream Deck Console" },
      { property: "og:description", content: "A modern, tactile control deck for your workflows." },
    ],
  }),
  component: Index,
});

const ICONS = {
  Mic, Video, Music, MessageSquare, Gamepad2, Camera, Headphones, ImageIcon,
  Lightbulb, Volume2, Power, Star, Heart, Play, Pause, SkipForward, Bell, Settings,
  Zap, Flame, Coffee, Phone, Mail, Cloud,
} as const;
type IconName = keyof typeof ICONS;

const COLORS = [
  { name: "brand", value: "#3E5BFF" },
  { name: "green", value: "#10B981" },
  { name: "red", value: "#EF4444" },
  { name: "amber", value: "#F59E0B" },
  { name: "purple", value: "#A855F7" },
  { name: "pink", value: "#EC4899" },
  { name: "cyan", value: "#06B6D4" },
  { name: "white", value: "#E5E7EB" },
];

type Key = { id: string; label: string; icon: IconName; color: string; customIcon?: string };
type Page = { id: string; name: string; keys: Key[] };

const STORAGE_KEY = "aether-deck-state-v1";

function defaultPages(): Page[] {
  return [
    {
      id: crypto.randomUUID(),
      name: "Main",
      keys: [
        { id: crypto.randomUUID(), label: "Mute Mic", icon: "Mic", color: "#3E5BFF" },
        { id: crypto.randomUUID(), label: "Webcam", icon: "Video", color: "#10B981" },
        { id: crypto.randomUUID(), label: "Spotify", icon: "Music", color: "#10B981" },
        { id: crypto.randomUUID(), label: "Discord", icon: "MessageSquare", color: "#3E5BFF" },
        { id: crypto.randomUUID(), label: "Gaming", icon: "Gamepad2", color: "#A855F7" },
      ],
    },
  ];
}

function Index() {
  const [pages, setPages] = useState<Page[]>(defaultPages);
  const [activePageId, setActivePageId] = useState<string>("");
  const [editing, setEditing] = useState<{ pageId: string; key: Key | null; slotIndex: number } | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { pages: Page[]; activePageId?: string };
        if (parsed.pages?.length) {
          setPages(parsed.pages);
          setActivePageId(parsed.activePageId ?? parsed.pages[0].id);
          setHydrated(true);
          return;
        }
      }
    } catch {}
    setActivePageId((p) => p || defaultPages()[0].id);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ pages, activePageId }));
  }, [pages, activePageId, hydrated]);

  useEffect(() => {
    if (!activePageId && pages[0]) setActivePageId(pages[0].id);
  }, [pages, activePageId]);

  const activePage = useMemo(
    () => pages.find((p) => p.id === activePageId) ?? pages[0],
    [pages, activePageId],
  );
  const activeIndex = pages.findIndex((p) => p.id === activePage?.id);

  const slots: (Key | null)[] = useMemo(() => {
    const arr: (Key | null)[] = Array(8).fill(null);
    activePage?.keys.slice(0, 8).forEach((k, i) => (arr[i] = k));
    return arr;
  }, [activePage]);

  function updatePage(id: string, updater: (p: Page) => Page) {
    setPages((prev) => prev.map((p) => (p.id === id ? updater(p) : p)));
  }

  function addPage() {
    const p: Page = { id: crypto.randomUUID(), name: `Page ${pages.length + 1}`, keys: [] };
    setPages((prev) => [...prev, p]);
    setActivePageId(p.id);
  }

  function deletePage(id: string) {
    if (pages.length <= 1) return;
    const idx = pages.findIndex((p) => p.id === id);
    const next = pages.filter((p) => p.id !== id);
    setPages(next);
    setActivePageId(next[Math.max(0, idx - 1)].id);
  }

  function openSlot(slotIndex: number) {
    if (!activePage) return;
    const key = activePage.keys[slotIndex] ?? null;
    setEditing({ pageId: activePage.id, key, slotIndex });
  }

  function saveKey(data: { label: string; icon: IconName; color: string; customIcon?: string }) {
    if (!editing) return;
    updatePage(editing.pageId, (p) => {
      const keys = [...p.keys];
      if (editing.key) {
        const i = keys.findIndex((k) => k.id === editing.key!.id);
        if (i >= 0) keys[i] = { ...keys[i], ...data, customIcon: data.customIcon };
      } else {
        keys.push({ id: crypto.randomUUID(), ...data });
      }
      return { ...p, keys };
    });
    setEditing(null);
  }

  function deleteKey() {
    if (!editing?.key) return;
    updatePage(editing.pageId, (p) => ({ ...p, keys: p.keys.filter((k) => k.id !== editing.key!.id) }));
    setEditing(null);
  }

  return (
    <div className="min-h-screen bg-canvas text-white font-sans selection:bg-brand/30 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-80 lg:min-h-screen border-b lg:border-b-0 lg:border-r border-white/5 bg-panel-bg flex flex-col">
        <div className="p-6 border-b border-white/5 flex items-center gap-3">
          <div className="size-8 bg-brand rounded-lg flex items-center justify-center shadow-lg shadow-brand/20">
            <div className="size-4 bg-white rounded-sm" />
          </div>
          <h1 className="font-mono tracking-tight text-lg font-semibold">AETHER DECK</h1>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto">
          <section>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-white/40 block mb-4">
              Pages
            </label>
            <div className="space-y-1.5">
              {pages.map((p, i) => (
                <div
                  key={p.id}
                  className={`group flex items-center justify-between rounded-lg border transition-all px-3 py-2 cursor-pointer ${
                    p.id === activePageId
                      ? "bg-key-bg border-brand/40 shadow-[0_0_0_1px_rgba(62,91,255,0.2)]"
                      : "bg-transparent border-white/5 hover:bg-white/[0.03]"
                  }`}
                  onClick={() => setActivePageId(p.id)}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono text-[10px] text-white/40 w-5 shrink-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm truncate">{p.name}</span>
                  </div>
                  {pages.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deletePage(p.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-white/40 hover:text-red-400"
                      aria-label="Delete page"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                onClick={addPage}
                className="w-full flex items-center gap-2 rounded-lg border border-dashed border-white/10 px-3 py-2 text-xs text-white/50 hover:text-white hover:border-brand/40 hover:bg-brand/5 transition-all"
              >
                <Plus className="size-3.5" />
                New Page
              </button>
            </div>
          </section>

          <section>
            <label className="text-[10px] font-semibold uppercase tracking-widest text-white/40 block mb-4">
              Quick Tips
            </label>
            <p className="text-[11px] leading-relaxed text-white/40">
              Click any empty slot to add a new key. Click an existing key to edit or delete it. Each page holds up to 8 keys.
            </p>
          </section>
        </div>

        <div className="p-6 border-t border-white/5 flex items-center justify-between">
          <span className="text-xs text-white/40 font-mono italic">v1.0.4-alpha</span>
          <div className="size-2 bg-accent-green rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col p-6 md:p-12">
        <header className="flex items-center justify-between mb-12 gap-4 flex-wrap">
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold truncate">{activePage?.name ?? "Console"}</h2>
            <p className="text-white/40 text-sm mt-1">
              {activePage?.keys.length ?? 0} / 8 keys active
            </p>
          </div>

          <div className="flex items-center bg-panel-bg p-1 rounded-xl border border-white/5 shadow-2xl">
            <button
              onClick={() => activeIndex > 0 && setActivePageId(pages[activeIndex - 1].id)}
              disabled={activeIndex <= 0}
              className="size-8 flex items-center justify-center text-white/40 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" />
            </button>
            {pages.map((p) => (
              <button
                key={p.id}
                onClick={() => setActivePageId(p.id)}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors max-w-[120px] truncate ${
                  p.id === activePageId
                    ? "bg-key-bg text-white shadow-sm border border-white/5"
                    : "text-white/40 hover:text-white"
                }`}
              >
                {p.name}
              </button>
            ))}
            <button
              onClick={() => activeIndex < pages.length - 1 && setActivePageId(pages[activeIndex + 1].id)}
              disabled={activeIndex >= pages.length - 1}
              className="size-8 flex items-center justify-center text-white/40 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
              aria-label="Next page"
            >
              <ChevronRight className="size-4" />
            </button>
            <div className="w-px h-4 bg-white/10 mx-2" />
            <button
              onClick={addPage}
              className="size-8 flex items-center justify-center text-white/40 hover:text-white transition-colors"
              aria-label="Add page"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 p-6 sm:p-8 rounded-[40px] bg-panel-bg border border-white/5 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] relative">
            {slots.map((key, i) => (
              <DeckSlot key={i} slot={key} onClick={() => openSlot(i)} />
            ))}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-48 h-1 bg-brand/50 blur-sm rounded-full" />
          </div>
        </div>

        <footer className="mt-12 flex justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="size-2 bg-brand rounded-full" />
            <span className="text-[10px] uppercase tracking-widest text-white/40">
              {activePage?.keys.length ?? 0} Active Keys
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-2 bg-white/20 rounded-full" />
            <span className="text-[10px] uppercase tracking-widest text-white/40">
              {pages.length} Page{pages.length > 1 ? "s" : ""}
            </span>
          </div>
        </footer>
      </main>

      {editing && (
        <KeyEditor
          existing={editing.key}
          onClose={() => setEditing(null)}
          onSave={saveKey}
          onDelete={editing.key ? deleteKey : undefined}
        />
      )}
    </div>
  );
}

function DeckSlot({ slot, onClick }: { slot: Key | null; onClick: () => void }) {
  if (!slot) {
    return (
      <button
        onClick={onClick}
        className="group size-28 sm:size-32 bg-key-bg/40 border border-white/5 border-dashed rounded-2xl flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:bg-key-bg hover:border-white/20 cursor-pointer"
      >
        <div className="size-8 rounded-full border border-white/10 flex items-center justify-center text-white/20 group-hover:text-white/60 transition-colors">
          <Plus className="size-4" />
        </div>
        <span className="text-[10px] font-medium tracking-widest uppercase text-white/20 group-hover:text-white/50">
          Empty
        </span>
      </button>
    );
  }
  const Icon = ICONS[slot.icon] ?? Star;
  return (
    <button
      onClick={onClick}
      style={{
        // @ts-expect-error css var
        "--key-accent": slot.color,
      }}
      className="group size-28 sm:size-32 bg-key-bg border border-key-border rounded-2xl flex flex-col items-center justify-center gap-3 transition-all duration-300 hover:-translate-y-1 cursor-pointer active:scale-95 active:translate-y-0 hover:border-[color:var(--key-accent)] hover:shadow-[0_15px_30px_-10px_var(--key-accent)]"
    >
      <div
        className="size-10 rounded-xl flex items-center justify-center border"
        style={{
          backgroundColor: `${slot.color}1A`,
          borderColor: `${slot.color}33`,
        }}
      >
        {slot.customIcon ? (
          <img src={slot.customIcon} alt="" className="size-7 object-contain" />
        ) : (
          <Icon className="size-5" style={{ color: slot.color }} />
        )}
      </div>
      <span className="text-[11px] font-medium tracking-wide uppercase text-white/70 group-hover:text-white text-center px-2 line-clamp-2">
        {slot.label}
      </span>
    </button>
  );
}

function KeyEditor({
  existing,
  onClose,
  onSave,
  onDelete,
}: {
  existing: Key | null;
  onClose: () => void;
  onSave: (data: { label: string; icon: IconName; color: string; customIcon?: string }) => void;
  onDelete?: () => void;
}) {
  const [label, setLabel] = useState(existing?.label ?? "");
  const [icon, setIcon] = useState<IconName>(existing?.icon ?? "Star");
  const [color, setColor] = useState(existing?.color ?? COLORS[0].value);
  const [customIcon, setCustomIcon] = useState<string | undefined>(existing?.customIcon);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const iconNames = Object.keys(ICONS) as IconName[];

  function handleFile(file: File) {
    setUploadError(null);
    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setUploadError("Image must be under 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setCustomIcon(dataUrl);
      extractDominantColor(dataUrl)
        .then((hex) => hex && setColor(hex))
        .catch(() => {});
    };
    reader.readAsDataURL(file);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-panel-bg border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
          <div>
            <h3 className="text-sm font-semibold">{existing ? "Edit Key" : "New Key"}</h3>
            <p className="text-[11px] text-white/40 mt-0.5 font-mono uppercase tracking-widest">
              Key Configuration
            </p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 overflow-y-auto">
          <div>
            <label className="text-xs text-white/60 mb-2 block">Label</label>
            <input
              autoFocus
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={20}
              placeholder="e.g. Mute Mic"
              className="w-full bg-key-bg border border-key-border rounded-md px-3 py-2 text-sm focus:outline-none focus:border-brand transition-colors"
            />
          </div>

          <div>
            <label className="text-xs text-white/60 mb-2 block">Icon</label>
            <div className="mb-3 flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex-1 h-16 rounded-lg border border-dashed border-white/10 hover:border-brand/50 hover:bg-brand/5 transition-all flex items-center justify-center gap-2 text-xs text-white/60 hover:text-white"
              >
                <Upload className="size-3.5" />
                {customIcon ? "Replace custom icon" : "Upload custom icon"}
              </button>
              {customIcon && (
                <div className="relative">
                  <div className="size-16 rounded-lg bg-key-bg border border-key-border flex items-center justify-center">
                    <img src={customIcon} alt="" className="size-10 object-contain" />
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomIcon(undefined)}
                    className="absolute -top-1.5 -right-1.5 size-5 rounded-full bg-red-500 hover:bg-red-400 text-white flex items-center justify-center shadow-lg"
                    aria-label="Remove custom icon"
                  >
                    <X className="size-3" />
                  </button>
                </div>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                  e.target.value = "";
                }}
              />
            </div>
            {uploadError && (
              <p className="text-[11px] text-red-400 mb-2">{uploadError}</p>
            )}
            <p className="text-[10px] text-white/40 mb-2 uppercase tracking-widest font-mono">
              {customIcon ? "Custom icon in use — gallery hidden" : "Or pick from gallery"}
            </p>
            {!customIcon && (
            <div className="grid grid-cols-6 gap-2 max-h-48 overflow-y-auto pr-1">
              {iconNames.map((name) => {
                const I = ICONS[name];
                const active = name === icon;
                return (
                  <button
                    key={name}
                    onClick={() => setIcon(name)}
                    className={`aspect-square rounded-lg flex items-center justify-center border transition-all ${
                      active
                        ? "bg-brand/15 border-brand text-white"
                        : "bg-key-bg border-key-border text-white/60 hover:text-white hover:border-white/30"
                    }`}
                    aria-label={name}
                  >
                    <I className="size-4" />
                  </button>
                );
              })}
            </div>
            )}
          </div>

          <div>
            <label className="text-xs text-white/60 mb-2 block">Color</label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setColor(c.value)}
                  className={`size-7 rounded-full border-2 transition-all ${
                    color === c.value
                      ? "border-white scale-110"
                      : "border-white/10 hover:border-white/40"
                  }`}
                  style={{ backgroundColor: c.value }}
                  aria-label={c.name}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div>
            <label className="text-xs text-white/60 mb-2 block">Preview</label>
            <div className="bg-canvas border border-white/5 rounded-xl p-6 flex justify-center">
              <div
                className="size-28 bg-key-bg border border-key-border rounded-2xl flex flex-col items-center justify-center gap-3"
                style={{ borderColor: `${color}55` }}
              >
                <div
                  className="size-10 rounded-xl flex items-center justify-center border"
                  style={{ backgroundColor: `${color}1A`, borderColor: `${color}33` }}
                >
                  {customIcon ? (
                    <img src={customIcon} alt="" className="size-7 object-contain" />
                  ) : (
                    (() => {
                      const I = ICONS[icon];
                      return <I className="size-5" style={{ color }} />;
                    })()
                  )}
                </div>
                <span className="text-[11px] font-medium tracking-wide uppercase text-white/80 text-center px-2 line-clamp-2">
                  {label || "Untitled"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-white/5 flex items-center gap-3">
          {onDelete && (
            <button
              onClick={onDelete}
              className="px-3 py-2.5 rounded-lg text-xs text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="size-3.5" />
              Delete
            </button>
          )}
          <div className="flex-1" />
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave({ label: label.trim() || "Untitled", icon, color, customIcon })}
            className="px-4 py-2.5 rounded-lg text-sm bg-brand hover:bg-brand/90 text-white font-medium shadow-lg shadow-brand/20 transition-all"
          >
            {existing ? "Save Changes" : "Add Key"}
          </button>
        </div>
      </div>
    </div>
  );
}
