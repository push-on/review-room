"use client";
import { useState, useRef, useEffect, type ReactNode } from "react";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Upload,
  Check,
  CheckCheck,
  ChevronDown,
  Trash2,
  Undo2,
  Scissors,
  MessageSquare,
  Send,
  Film,
  Download,
  Link2,
  Pencil,
  RotateCcw,
  RotateCw,
  CloudCheck,
  X,
  FolderOpen,
  LoaderCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
type Note = { id: string; t: number; text: string; done: boolean };
type Cut = { start: number; end: number };
type Edits = { status: string; notes: Note[]; cuts: Cut[] };
type Clip = {
  id: string;
  name: string;
  size: number;
  revision: number;
  edits: Edits;
};
const demo: Clip = {
  id: "guide",
  name: "Review Room · Quick tour",
  size: 0,
  revision: 0,
  edits: { notes: [], cuts: [], status: "In review" },
};
const clock = (t: number) =>
  [Math.floor(t / 60), Math.floor(t % 60)]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
async function request(path = "/api", data?: unknown) {
  const res = await fetch(
    path,
    data
      ? {
          method: data instanceof Blob ? "PUT" : "POST",
          headers: {
            "x-review-room": "1",
            "Content-Type":
              data instanceof Blob
                ? "application/octet-stream"
                : "application/json",
          },
          body: data instanceof Blob ? data : JSON.stringify(data),
        }
      : { cache: "no-store" },
  );
  const result: any = await res.json().catch(() => null);
  if (!res.ok || !result)
    throw Error(
      result?.error || "Connection interrupted. Reload to reconnect.",
    );
  return result;
}
function Tool({
  name,
  children,
  act,
  on = false,
  disabled = false,
}: {
  name: string;
  children: ReactNode;
  act: () => void;
  on?: boolean;
  disabled?: boolean;
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      title={name}
      aria-label={name}
      disabled={disabled}
      className={on ? "selected" : ""}
      onClick={act}
    >
      {children}
    </Button>
  );
}
export default function Page() {
  const [clips, setClips] = useState<Clip[]>([demo]),
    [id, setId] = useState("guide"),
    [ready, setReady] = useState(false);
  const [error, fail] = useState(""),
    [progress, report] = useState(""),
    [saving, busy] = useState(false),
    [limit, quality] = useState(1080);
  const file = useRef<HTMLInputElement>(null);
  async function reload(selected?: string) {
    const list: Clip[] = await request();
    const pick =
      list.find((c) => c.id === (selected || location.hash.slice(1))) ||
      list[0];
    setClips(list);
    setId(pick.id);
    setReady(true);
  }
  useEffect(() => {
    reload().catch((e) => fail(e.message));
  }, []);
  function choose(key: string) {
    setId(key);
    history.replaceState(null, "", "#" + key);
    fail("");
  }
  async function upload(source: File) {
    fail("");
    report("Preparing preview");
    let session;
    try {
      const { optimize } = await import("./optimize");
      const video = await optimize(source, limit, (n) =>
        report("Optimizing " + Math.round(n * 100) + "%"),
      );
      session = await request("/api", { action: "begin" });
      const parts = [],
        step = 8 * 1024 ** 2;
      for (let i = 0; i < video.size; i += step) {
        report("Uploading " + Math.round((i / video.size) * 100) + "%");
        const url: string =
          "/api?" +
          new URLSearchParams({ ...session, part: String(parts.length + 1) });
        const chunk = video.slice(i, i + step);
        parts.push(await request(url, chunk).catch(() => request(url, chunk)));
      }
      const { id: newId } = await request("/api", {
        ...session,
        action: "finish",
        parts,
        name:
          source.name
            .replace(/\.[^.]+$/, "")
            .trim()
            .slice(0, 160) || "New video",
      });
      session = null;
      await reload(newId);
      choose(newId);
    } catch (e) {
      fail((e as Error).message);
      if (session)
        await request("/api", { action: "abort", ...session }).catch(() => {});
    } finally {
      report("");
    }
  }
  const clip = clips.find((c) => c.id === id)!;
  async function save(edits: Edits) {
    if (!ready || saving) return false;
    busy(true);
    fail("");
    try {
      const { revision } = await request("/api", {
        action: "save",
        id,
        revision: clip.revision,
        edits,
      });
      setClips((old) =>
        old.map((c) => (c.id === id ? { ...c, edits, revision } : c)),
      );
      return true;
    } catch (e) {
      fail((e as Error).message);
      return false;
    } finally {
      busy(false);
    }
  }
  return (
    <main>
      <header>
        <img src="/favicon.svg" alt="" width="32" height="32" />
        <strong>Review Room</strong>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" disabled={saving} className="library">
              <FolderOpen />
              <span>{clip.name}</span>
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {clips.map((c) => (
              <DropdownMenuItem key={c.id} onSelect={() => choose(c.id)}>
                <Film />
                {c.name}
                {c.id === id && <Check />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="grow" />
        {saving ? (
          <LoaderCircle className="spin" />
        ) : ready ? (
          <CloudCheck className="cloud" aria-label="Synced" />
        ) : null}
        <input
          type="file"
          hidden
          accept="video/*"
          ref={file}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f);
            e.target.value = "";
          }}
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              disabled={!!progress}
              title="Upload quality"
            >
              {limit}p<ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {[720, 1080].map((n) => (
              <DropdownMenuItem key={n} onSelect={() => quality(n)}>
                {n === 720 ? "720p · Data saver" : "1080p · Full HD"}
                {n === limit && <Check />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          aria-label="Upload video"
          title="Upload video"
          disabled={!ready || !!progress || saving}
          onClick={() => file.current?.click()}
        >
          <Upload />
          <span className="wide">Upload</span>
        </Button>
      </header>
      {progress && (
        <div role="status" className="banner">
          {progress}
        </div>
      )}
      {error && (
        <div role="alert" className="banner error">
          {error}
          <Tool name="Dismiss" act={() => fail("")}>
            <X />
          </Tool>
        </div>
      )}
      <Review
        key={id}
        clip={clip}
        save={save}
        disabled={!ready || saving}
        fail={fail}
      />
    </main>
  );
}
function Review({
  clip,
  save,
  disabled,
  fail,
}: {
  clip: Clip;
  save: (v: Edits) => Promise<boolean>;
  disabled: boolean;
  fail: (s: string) => void;
}) {
  const v = useRef<HTMLVideoElement>(null),
    box = useRef<HTMLTextAreaElement>(null);
  const [time, tick] = useState(0),
    [duration, length] = useState(0),
    [playing, play] = useState(false),
    [muted, mute] = useState(false),
    [speed, rate] = useState(1);
  const [tab, panel] = useState("Notes"),
    [draft, write] = useState(""),
    [edit, editing] = useState<Note | null>(null),
    [last, undo] = useState<Edits | null>(null);
  const [range, mark] = useState([0, 0]),
    [preview, apply] = useState(true),
    [copied, copy] = useState(false);
  const { notes, cuts, status } = clip.edits,
    src = clip.id === "guide" ? "/guide.mp4" : "/api?video=" + clip.id;
  function seek(t: number) {
    if (v.current) {
      v.current.currentTime = Math.max(0, Math.min(duration, t));
      tick(v.current.currentTime);
    }
  }
  function toggle() {
    const el = v.current!;
    if (el.paused) el.play().catch(() => fail("Tap play to retry."));
    else el.pause();
  }
  async function update(change: Partial<Edits>) {
    if (await save({ ...clip.edits, ...change })) {
      undo(clip.edits);
      return true;
    }
    return false;
  }
  useEffect(() => {
    if (!preview || !playing || !cuts.length) return;
    const el = v.current!;
    let handle = 0;
    function check() {
      const cut = cuts.find(
        (c) => el.currentTime >= c.start && el.currentTime < c.end - 0.001,
      );
      if (cut) el.currentTime = cut.end;
      handle = requestAnimationFrame(check);
    }
    check();
    return () => cancelAnimationFrame(handle);
  }, [preview, playing, cuts]);
  async function post() {
    if (!draft.trim()) return;
    const note = edit
      ? { ...edit, text: draft.trim() }
      : {
          id: crypto.randomUUID(),
          t: v.current!.currentTime,
          text: draft.trim(),
          done: false,
        };
    if (
      await update({
        notes: [...notes.filter((n) => n.id !== note.id), note].sort(
          (a, b) => a.t - b.t,
        ),
      })
    ) {
      write("");
      editing(null);
    }
  }
  const adjusted = duration - cuts.reduce((a, b) => a + b.end - b.start, 0);
  const invalid =
    range[1] - range[0] < 0.05 ||
    range[1] - range[0] >= adjusted - 0.05 ||
    cuts.some((c) => range[0] < c.end && range[1] > c.start);
  return (
    <section>
      <div className="player">
        <div className="stage">
          <video
            ref={v}
            key={src}
            playsInline
            preload="metadata"
            muted={muted}
            src={src}
            poster={clip.id === "guide" ? "/cover.jpg" : undefined}
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              length(d);
              mark([0, d]);
              const saved = Number(localStorage.getItem("pos:" + clip.id));
              if (saved > 0 && saved < d - 1)
                e.currentTarget.currentTime = saved;
            }}
            onTimeUpdate={(e) => tick(e.currentTarget.currentTime)}
            onPlay={() => play(true)}
            onPause={(e) => {
              play(false);
              localStorage.setItem(
                "pos:" + clip.id,
                String(e.currentTarget.currentTime),
              );
            }}
            onError={() =>
              fail("Unable to load video. Check your connection and reload.")
            }
            onClick={toggle}
          />
          {!playing && (
            <button className="big" onClick={toggle} aria-label="Play video">
              <Play fill="currentColor" />
            </button>
          )}
        </div>
        <div className="deck">
          <div className="rail">
            {duration > 0 &&
              notes.map((n) => (
                <button
                  key={n.id}
                  title={n.text}
                  aria-label={"Jump to " + clock(n.t)}
                  onClick={() => seek(n.t)}
                  style={{ left: (n.t / duration) * 100 + "%" }}
                  className={n.done ? "done" : ""}
                />
              ))}
            <Slider
              value={[time]}
              max={duration || 1}
              step={0.01}
              onValueChange={([t]) => seek(t)}
              aria-label="Seek"
            />
          </div>
          <div className="row">
            <Tool name={playing ? "Pause" : "Play"} act={toggle}>
              {playing ? <Pause /> : <Play fill="currentColor" />}
            </Tool>
            <Tool name="Back five seconds" act={() => seek(time - 5)}>
              <RotateCcw />
            </Tool>
            <Tool name="Forward five seconds" act={() => seek(time + 5)}>
              <RotateCw />
            </Tool>
            <time>
              {clock(time)} <span>/ {clock(duration)}</span>
            </time>
            <div className="grow" />
            <Button
              variant="ghost"
              onClick={() => {
                const n = speed === 2 ? 1 : speed + 0.25;
                rate(n);
                v.current!.playbackRate = n;
              }}
            >
              {speed}×
            </Button>
            <Tool name={muted ? "Unmute" : "Mute"} act={() => mute(!muted)}>
              {muted ? <VolumeX /> : <Volume2 />}
            </Tool>
            <Tool
              name="Fullscreen"
              act={() => {
                const el = v.current! as HTMLVideoElement & {
                  webkitEnterFullscreen?: () => void;
                };
                if (el.webkitEnterFullscreen) el.webkitEnterFullscreen();
                else if (el.requestFullscreen) {
                  el.controls = true;
                  el.onfullscreenchange = () => {
                    el.controls = !!document.fullscreenElement;
                  };
                  void el.requestFullscreen();
                }
              }}
            >
              <Maximize />
            </Tool>
          </div>
        </div>
        <div className="info row">
          <h1>{clip.name}</h1>
          <div className="grow" />
          <Tool
            name={copied ? "Link copied" : "Copy private link"}
            act={async () => {
              try {
                await navigator.clipboard.writeText(
                  location.origin + "/#" + clip.id,
                );
                copy(true);
                setTimeout(() => copy(false), 1800);
              } catch {
                fail("Copy the link from the address bar.");
              }
            }}
          >
            {copied ? <Check /> : <Link2 />}
          </Tool>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                disabled={disabled}
                variant="secondary"
                className="decision"
              >
                <i data-status={status} />
                {status}
                <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {["In review", "Changes requested", "Approved"].map((s) => (
                <DropdownMenuItem
                  key={s}
                  onSelect={() => void update({ status: s })}
                >
                  {s}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <aside>
        <nav className="row">
          {["Notes", "Edit"].map((s) => (
            <Button
              key={s}
              variant="ghost"
              className={tab === s ? "selected" : ""}
              onClick={() => panel(s)}
            >
              {s === "Notes" ? <MessageSquare /> : <Scissors />}
              {s}
              {s === "Notes" && (
                <small>{notes.filter((n) => !n.done).length}</small>
              )}
            </Button>
          ))}
          <div className="grow" />
          <Tool
            name="Undo last change"
            disabled={!last || disabled}
            act={async () => {
              if (last && (await save(last))) undo(null);
            }}
          >
            <Undo2 />
          </Tool>
          <Tool
            name="Download notes and edit list"
            act={() => {
              const a = document.createElement("a");
              a.href = URL.createObjectURL(
                new Blob([JSON.stringify(clip, null, 2)], {
                  type: "application/json",
                }),
              );
              a.download = clip.name + ".json";
              a.click();
              setTimeout(() => URL.revokeObjectURL(a.href), 1000);
            }}
          >
            <Download />
          </Tool>
        </nav>
        {tab === "Notes" ? (
          <>
            <div className="feed">
              {!notes.length && (
                <div className="empty">
                  <MessageSquare />
                  <b>No notes yet</b>
                  <span>Pause on a frame to leave feedback.</span>
                </div>
              )}
              {notes.map((n) => (
                <article key={n.id} className={n.done ? "resolved" : ""}>
                  <div className="row">
                    <Button
                      variant="ghost"
                      className="stamp"
                      onClick={() => {
                        v.current?.pause();
                        seek(n.t);
                      }}
                    >
                      {clock(n.t)}
                    </Button>
                    <div className="grow" />
                    <Tool
                      name={n.done ? "Reopen" : "Resolve"}
                      disabled={disabled}
                      on={n.done}
                      act={() =>
                        void update({
                          notes: notes.map((o) =>
                            o === n ? { ...o, done: !o.done } : o,
                          ),
                        })
                      }
                    >
                      <CheckCheck />
                    </Tool>
                    <Tool
                      name="Edit note"
                      act={() => {
                        editing(n);
                        write(n.text);
                        box.current?.focus();
                      }}
                    >
                      <Pencil />
                    </Tool>
                    <Tool
                      name="Delete note"
                      disabled={disabled || edit?.id === n.id}
                      act={() =>
                        void update({ notes: notes.filter((o) => o !== n) })
                      }
                    >
                      <Trash2 />
                    </Tool>
                  </div>
                  <p>{n.text}</p>
                </article>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void post();
              }}
            >
              <textarea
                aria-label="Note"
                ref={box}
                maxLength={3000}
                placeholder="Add a note…"
                value={draft}
                onFocus={() => v.current?.pause()}
                onChange={(e) => write(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.ctrlKey || e.metaKey))
                    void post();
                }}
              />
              <div className="row">
                <time>{clock(edit?.t ?? time)}</time>
                <div className="grow" />
                {edit && (
                  <Tool
                    name="Cancel edit"
                    act={() => {
                      editing(null);
                      write("");
                    }}
                  >
                    <X />
                  </Tool>
                )}
                <Button
                  disabled={disabled || !draft.trim()}
                  type="submit"
                  aria-label={edit ? "Save note" : "Post note"}
                >
                  {edit ? <Check /> : <Send />}
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="feed editor">
            <div className="row">
              <b>Remove a section</b>
              <div className="grow" />
              <time>{clock(Math.max(0, adjusted))}</time>
            </div>
            <p>
              Set the start and end on the timeline. Your source stays intact.
            </p>
            <Slider
              value={range}
              min={0}
              max={duration || 1}
              step={0.01}
              onValueChange={(r) => {
                apply(false);
                v.current?.pause();
                seek(r[0] !== range[0] ? r[0] : r[1]);
                mark(r);
              }}
            />
            <div className="row">
              <Button
                variant="secondary"
                onClick={() => mark([Math.min(time, range[1]), range[1]])}
              >
                In {clock(range[0])}
              </Button>
              <Button
                variant="secondary"
                onClick={() => mark([range[0], Math.max(time, range[0])])}
              >
                Out {clock(range[1])}
              </Button>
              <div className="grow" />
              <Button
                disabled={disabled || invalid}
                onClick={async () => {
                  if (
                    await update({
                      cuts: [...cuts, { start: range[0], end: range[1] }].sort(
                        (a, b) => a.start - b.start,
                      ),
                    })
                  ) {
                    mark([0, duration]);
                    apply(true);
                    seek(Math.max(0, range[0] - 2));
                  }
                }}
              >
                <Scissors />
                Cut
              </Button>
            </div>
            <Button
              variant="ghost"
              className={preview ? "selected" : ""}
              onClick={() => apply(!preview)}
            >
              {preview ? <Check /> : <Film />}Preview cuts
            </Button>
            {cuts.map((c) => (
              <div className="row cut" key={c.start}>
                <time>
                  {clock(c.start)} – {clock(c.end)}
                </time>
                <div className="grow" />
                <Tool
                  name="Restore section"
                  disabled={disabled}
                  act={() => void update({ cuts: cuts.filter((o) => o !== c) })}
                >
                  <Undo2 />
                </Tool>
              </div>
            ))}
          </div>
        )}
      </aside>
    </section>
  );
}
