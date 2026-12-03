import {
  Component,
  ElementRef,
  OnInit,
  OnDestroy,
  ViewChild,
  signal,
  computed,
  NgZone,
  afterNextRender,
} from '@angular/core';
import { CommonModule } from '@angular/common';

interface Reel {
  id: string;
  cover: string;
  caption: string;
  music: string;
  baseLikes: number;
  comments: string;
}

interface GalleryItem {
  src: string;
  title: string;
  cat: string;
}

interface ExperienceItem {
  period: string;
  current: boolean;
  role: string;
  company: string;
  desc: string[];
}

interface Track {
  title: string;
  album: string;
  dur: string;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit, OnDestroy {
  @ViewChild('rootEl') rootEl!: ElementRef<HTMLDivElement>;
  @ViewChild('spotEl') spotEl!: ElementRef<HTMLDivElement>;
  @ViewChild('nameEl') nameEl!: ElementRef<HTMLHeadingElement>;
  @ViewChild('knobEl') knobEl!: ElementRef<HTMLSpanElement>;
  @ViewChild('tcEl') tcEl!: ElementRef<HTMLSpanElement>;
  @ViewChild('headEl') headEl!: ElementRef<HTMLDivElement>;
  @ViewChild('scrollerEl') scrollerEl!: ElementRef<HTMLDivElement>;
  @ViewChild('loaderEl') loaderEl!: ElementRef<HTMLDivElement>;
  @ViewChild('loadPctEl') loadPctEl!: ElementRef<HTMLSpanElement>;
  @ViewChild('loadBarEl') loadBarEl!: ElementRef<HTMLDivElement>;
  @ViewChild('loadStageEl') loadStageEl!: ElementRef<HTMLDivElement>;
  @ViewChild('loadFrameEl') loadFrameEl!: ElementRef<HTMLSpanElement>;
  @ViewChild('loadTcEl') loadTcEl!: ElementRef<HTMLSpanElement>;
  @ViewChild('loadQrEl') loadQrEl!: ElementRef<HTMLDivElement>;
  @ViewChild('loadScanEl') loadScanEl!: ElementRef<HTMLDivElement>;

  isDark = true;
  isPlaying = true;
  activeReel = 0;
  galleryFilter = 'All';
  toolFilter = 'All';
  nowPlaying: number | null = null;
  liked: boolean[] = new Array(12).fill(false);
  reelPlaying: boolean[] = new Array(12).fill(false);
  qrCells: { row: number; left: string; top: string; size: string }[] = [];
  qrTotal = 0;

  private _p = 0;
  private _reelScrollTimeout: any;
  private _last = 0;
  private _raf = 0;
  private _loadRaf = 0;
  private _loaded = false;
  private _mag: Array<[HTMLElement, (e: MouseEvent) => void, () => void]> = [];
  private _spot?: (e: MouseEvent) => void;
  private _revealIO?: IntersectionObserver;
  private _onReelScroll?: () => void;
  private _lastTap = 0;
  private _introEls: Array<[HTMLElement, string]> = [];
  private _qrN = 25;
  private _revRow = -1;
  private _audio?: HTMLAudioElement;

  readonly reelData: Reel[] = [
    { id: 'reel-1', cover: 'uploads/moorthy.mp4', caption: "Jailer 2 promo for Amazon Prime", music: 'Original Audio', baseLikes: 12345, comments: '214' },
    { id: 'reel-2', cover: 'uploads/creative.mp4', caption: "My personal portfolio", music: 'Original Audio', baseLikes: 6779, comments: '122' },
    { id: 'reel-3', cover: 'uploads/sunday.mp4', caption: "A Fun vlog edit", music: 'Original Audio', baseLikes: 3213, comments: '321' },
    { id: 'reel-4', cover: 'uploads/one.mp4', caption: "Valentine's day prototype", music: 'Original Audio', baseLikes: 7843, comments: '214' },
    { id: 'reel-5', cover: 'uploads/two.mp4', caption: 'Tether tools cable ad', music: 'Original Audio', baseLikes: 15320, comments: '489' },
    { id: 'reel-6', cover: 'uploads/three.mp4', caption: 'Kohler shower Ad', music: 'Original Audio', baseLikes: 3671, comments: '77' },
    { id: 'reel-7', cover: 'uploads/four.mp4', caption: 'Jaguar Automation Systems', music: 'Original Audio', baseLikes: 29450, comments: '832' },
    { id: 'reel-8', cover: 'uploads/five.mp4', caption: 'GRT Jewellers Ad', music: 'Original Audio', baseLikes: 11280, comments: '305' },
    { id: 'reel-9', cover: 'uploads/six.mp4', caption: 'Asta Ad', music: 'Original Audio', baseLikes: 52190, comments: '1673' },
    { id: 'reel-10', cover: 'uploads/seven.mp4', caption: 'Ibaco Ad', music: 'Original Audio', baseLikes: 4920, comments: '136' },
    { id: 'reel-11', cover: 'uploads/eight.mp4', caption: 'GRT Gemstones Ad', music: 'Original Audio', baseLikes: 18760, comments: '624' },
    { id: 'reel-12', cover: 'uploads/nine.mp4', caption: 'XTrac Ad', music: 'Original Audio', baseLikes: 12760, comments: '987' },
    { id: 'reel-13', cover: 'uploads/ten.mp4', caption: 'Bajaj SIP Ad', music: 'Original Audio', baseLikes: 1760, comments: '32' },
    { id: 'reel-14', cover: 'uploads/eleven.mp4', caption: 'Unfinished Melodies Band Promo', music: 'Original Audio', baseLikes: 320, comments: '256' },
    { id: 'reel-15', cover: 'uploads/twelve.mp4', caption: 'GRT Jewellers Ad', music: 'Original Audio', baseLikes: 100760, comments: '2390' },
  ];

  readonly galleryItems: GalleryItem[] = [
    { src: 'uploads/COOKE WORKSHOP  POSTER 1 BY 4.png', title: 'Cooke Workshop', cat: 'Campaigns' },
    { src: 'uploads/Cooke lenses.png', title: 'Cooke SP3 · Black Friday', cat: 'Campaigns' },
    { src: 'uploads/Black friday angelbird.png', title: 'Angelbird · Black Friday', cat: 'Campaigns' },
    { src: 'uploads/Canon Story 3.png', title: 'Canon EOS R100 · Born to Create', cat: 'Campaigns' },
    { src: 'uploads/year end sale 3.png', title: 'Srishti · Year End Sale', cat: 'Campaigns' },
    { src: 'uploads/Rapido page 1.png', title: 'Rapido · Urban Travel', cat: 'Branding' },
    { src: 'uploads/rapido page 2.png', title: 'Rapido · Merch System', cat: 'Branding' },
    { src: 'uploads/rapido page 3.png', title: 'Rapido · Logo Variations', cat: 'Branding' },
    { src: 'uploads/Page 4.png', title: 'Rapido · Apparel Mockup', cat: 'Branding' },
    { src: 'uploads/kredly logo.png', title: 'Kredly · Identity', cat: 'Branding' },
    { src: 'uploads/Unfinished melodies.png', title: 'Unfinished Melodies · Identity', cat: 'Branding' },
    { src: 'uploads/Friendship day draft 2 v2.png', title: 'Friendship Day', cat: 'Festive' },
    { src: 'uploads/madras day 11.png', title: '386th Madras Day', cat: 'Festive' },
    { src: 'uploads/wildlife 2.png', title: 'National Wildlife Day', cat: 'Festive' },
    { src: 'uploads/Ganesh chathurthi 4.png', title: 'Ganesh Chaturthi', cat: 'Festive' },
    { src: 'uploads/Raksha bandan whatsapp creative.png', title: 'Raksha Bandhan', cat: 'Festive' },
    { src: 'uploads/comic b1.png', title: "I'm Just a Cooke", cat: 'Comics' },
    { src: 'uploads/Comic 3.png', title: 'For Your Development', cat: 'Comics' },
  ];

  readonly experience: ExperienceItem[] = [
    {
      period: 'Oct 2026 — Present',
      current: true,
      role: 'Video Editor',
      company: 'Triodawn',
      desc: [
        'Video Editing',
        'Motion Graphics',
        'AI-Powered Image Editing',
        'Davinci Resolve'
      ],
    },
    {
      period: 'Mar 2026 — July 2026',
      current: false,
      role: 'Video Editor - Motion Graphic Designer',
      company: 'Social Beat',
      desc: [
        'Video Editing',
        'Motion Graphics',
        'AI-Powered Image Editing',
      ],
    },
    {
      period: 'Nov 2025 - Feb 2026',
      current: false,
      role: 'Graphic Designer & Video Editor',
      company: 'Vidocto',
      desc: [
        'Graphic Design',
        'Video Editing',
        'Motion Graphics',
        'User Interface Design',
        'Adobe Creative Suite',
      ],
    },
    {
      period: 'Oct 2024 - Nov 2025',
      current: false,
      role: 'Graphic Designer',
      company: 'Srishti Digilife',
      desc: [
        'User Experience',
        'Adobe Photoshop',
        'Adobe Illustrator',
        'Adobe InDesign',
        'Adobe Creative Suite',
      ],
    },
    {
      period: 'Feb 2023 - Sep 2024',
      current: false,
      role: 'Social Media Designer',
      company: 'EssEmm Corporation',
      desc: [
        'Adobe Photoshop',
        'Adobe Illustrator',
        'Adobe After Effects',
        'Social Media Graphic Design',
        'Video Editing',
        'Adobe Premiere Pro',
        'Graphic Design',
        'Motion Graphics',
      ],
    },
  ];

  readonly tracks: Track[] = [
    { title: 'Nee En Replay', album: 'Unfinished Melodies', dur: '3:24' },
  ];

  readonly galleryChips = ['All', 'Campaigns', 'Branding', 'Festive', 'Comics'];
  readonly toolChips = ['All', 'Videos', 'Graphic & UI Design', 'Audio & Music', 'AI Prompting', 'Video AI', 'Photos'];

  readonly tools = [
    { abbr: 'Pr', name: 'Premiere Pro', sub: 'Videos', color: '#ff5c9e', bg: '#1d0a2d', delay: '0s' },
    { abbr: 'DR', name: 'DaVinci Resolve', sub: 'Videos', color: '#6c9eff', bg: '#07101d', delay: '.2s' },
    { abbr: 'Ae', name: 'After Effects', sub: 'Videos', color: '#9277ff', bg: '#100a2f', delay: '.4s' },
    { abbr: 'Ps', name: 'Photoshop', sub: 'Graphic & UI Design', color: '#31a8ff', bg: '#061e34', delay: '.6s' },
    { abbr: 'Ai', name: 'Illustrator', sub: 'Graphic & UI Design', color: '#ff9a00', bg: '#2f1500', delay: '.8s' },
    { abbr: 'Ca', name: 'Canva', sub: 'Graphic & UI Design', color: '#05c7a0', bg: '#05221b', delay: '1s' },
    { abbr: 'Fi', name: 'Figma', sub: 'Graphic & UI Design', color: '#a259ff', bg: '#120f1e', delay: '1.2s' },
    { abbr: 'FL', name: 'FL Studio', sub: 'Audio & Music', color: '#ff9f1c', bg: '#231500', delay: '1.4s' },
    { abbr: 'Cl', name: 'Claude', sub: 'AI Prompting', color: '#ffcd00', bg: '#312900', delay: '1.6s' },
    { abbr: 'Kl', name: 'Kling', sub: 'Video AI', color: '#ff6b8a', bg: '#2d0b13', delay: '1.8s' },
    { abbr: 'Hg', name: 'Higgsfield', sub: 'Video AI', color: '#4a90e2', bg: '#0f1c36', delay: '2s' },
    { abbr: 'NB', name: 'Nano Banana', sub: 'Photos', color: '#ffd34e', bg: '#2c2205', delay: '2.2s' },
  ];

  get filteredGallery(): GalleryItem[] {
    if (this.galleryFilter === 'All') return this.galleryItems;
    return this.galleryItems.filter(i => i.cat === this.galleryFilter);
  }

  get activeLabel(): string {
    return String(this.activeReel + 1).padStart(2, '0');
  }

  get reelTotal(): string {
    return String(this.reelData.length).padStart(2, '0');
  }

  get filteredTools() {
    if (this.toolFilter === 'All') return this.tools;
    return this.tools.filter(tool => tool.sub === this.toolFilter);
  }

  get galleryCount(): string {
    return String(this.filteredGallery.length).padStart(2, '0');
  }

  constructor(private zone: NgZone) {
    afterNextRender(() => {
      this.initAfterRender();
    });
  }

  ngOnInit() {
    this.qrCells = this._buildQrCells();
    this.qrTotal = this.qrCells.length;
    this._audio = new Audio('uploads/replay.wav');
    this._audio.loop = true;
  }

  private initAfterRender() {
    // Hold hero intro animations until loader hands off
    const root = this.rootEl?.nativeElement;
    if (root) {
      root.querySelectorAll<HTMLElement>('[data-letter-in]').forEach(el => {
        this._introEls.push([el, el.style.animationPlayState]);
        el.style.animationPlayState = 'paused';
      });
    }

    this.runLoader();
    this.initMagnetic();
    this.initSpotlight();
    this.initScrollReveal();
    this.startTimelineScrubber();
    this.initReelScroll();
  }

  ngOnDestroy() {
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._loadRaf) cancelAnimationFrame(this._loadRaf);
    if (this._revealIO) this._revealIO.disconnect();
    const scEl = this.scrollerEl?.nativeElement;
    if (scEl && this._onReelScroll) scEl.removeEventListener('scroll', this._onReelScroll);
    this._mag.forEach(([el, mv, lv]) => {
      el.removeEventListener('mousemove', mv);
      el.removeEventListener('mouseleave', lv);
    });
    const root = this.rootEl?.nativeElement;
    if (root && this._spot) root.removeEventListener('mousemove', this._spot);
  }

  private _buildQrCells() {
    const N = 25;
    const m = Array.from({ length: N }, () => Array(N).fill(false));
    const finder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        m[r0 + r][c0 + c] = edge || inner;
      }
    };
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
    for (let i = 8; i < N - 8; i++) { m[6][i] = i % 2 === 0; m[i][6] = i % 2 === 0; }
    const a0 = N - 9;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const edge = r === 0 || r === 4 || c === 0 || c === 4;
      const mid = r === 2 && c === 2;
      m[a0 + r][a0 + c] = edge || mid;
    }
    const inFinder = (r: number, c: number) => (r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8);
    const inAlign = (r: number, c: number) => r >= a0 && r <= a0 + 4 && c >= a0 && c <= a0 + 4;
    let seed = 7;
    const rnd = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (inFinder(r, c) || inAlign(r, c) || r === 6 || c === 6) continue;
      m[r][c] = rnd() > 0.52;
    }
    const u = 100 / N;
    const cells: { row: number; left: string; top: string; size: string }[] = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (m[r][c]) cells.push({ row: r, left: (c * u).toFixed(3) + '%', top: (r * u).toFixed(3) + '%', size: u.toFixed(3) + '%' });
    }
    this._qrN = N;
    return cells;
  }

  private runLoader() {
    const barEl = this.loadBarEl?.nativeElement;
    const stageEl = this.loadStageEl?.nativeElement;
    const frameEl = this.loadFrameEl?.nativeElement;
    const tcEl = this.loadTcEl?.nativeElement;
    const loaderEl = this.loaderEl?.nativeElement;
    const scanEl = this.loadScanEl?.nativeElement;
    const qrEl = this.loadQrEl?.nativeElement;
    const N = this._qrN;
    const total = this.qrTotal;
    const cells = qrEl ? qrEl.querySelectorAll<HTMLElement>('[data-qr]') : [];

    const stages: [number, string][] = [
      [0, 'Locating code'], [16, 'Aligning finder'], [34, 'Reading modules'],
      [56, 'Decoding payload'], [76, 'Verifying ECC'], [92, 'Unpacking portfolio'],
    ];

    this._loaded = document.readyState === 'complete';
    if (!this._loaded) {
      window.addEventListener('load', () => { this._loaded = true; }, { once: true });
    }

    let shown = 0;
    let target = 0;
    const MIN_MS = 2200;
    const start = performance.now();

    const tick = () => {
      const elapsed = performance.now() - start;
      const ramp = Math.min(90, (elapsed / MIN_MS) * 90);
      target = (this._loaded && elapsed >= MIN_MS) ? 100 : Math.min(ramp, 90);
      shown += (target - shown) * 0.12;
      if (target >= 100 && shown > 99.4) shown = 100;
      const p = Math.round(shown);

      // Scan line sweeps down the QR
      if (scanEl) scanEl.style.top = p + '%';

      // Reveal QR modules row by row as scan passes
      const revRow = Math.floor(p / 100 * N);
      if (revRow !== this._revRow) {
        this._revRow = revRow;
        cells.forEach(el => {
          const row = parseInt(el.getAttribute('data-row') || '0', 10);
          if (row <= revRow) el.style.opacity = '1';
        });
      }

      if (barEl) barEl.style.width = p + '%';
      if (frameEl) frameEl.textContent = String(Math.round(p / 100 * total)).padStart(3, '0');
      if (tcEl) tcEl.textContent = p < 100 ? 'DECODING…' : 'VERIFIED ✓';

      if (stageEl) {
        let label = stages[0][1];
        for (const [thr, txt] of stages) if (p >= thr) label = txt;
        if (stageEl.textContent !== label) stageEl.textContent = label;
      }

      if (p >= 100) {
        if (scanEl) scanEl.style.opacity = '0';
        if (loaderEl) {
          loaderEl.style.background = 'transparent';
          loaderEl.querySelectorAll<HTMLElement>('[data-hud]').forEach(h => { h.style.opacity = '0'; });
        }
        // Scatter QR cells outward
        cells.forEach(el => {
          const ang = Math.random() * Math.PI * 2;
          const dist = 320 + Math.random() * 760;
          const dx = Math.cos(ang) * dist;
          const dy = Math.sin(ang) * dist;
          const rot = (Math.random() * 2 - 1) * 240;
          el.style.transition = 'transform .95s cubic-bezier(.22,1,.3,1), opacity .95s ease';
          el.style.transitionDelay = (Math.random() * 0.22).toFixed(3) + 's';
          el.style.transform = `translate(${dx.toFixed(0)}px,${dy.toFixed(0)}px) rotate(${rot.toFixed(0)}deg) scale(0)`;
          el.style.opacity = '0';
        });
        if (loaderEl) {
          loaderEl.style.pointerEvents = 'none';
          setTimeout(() => { if (loaderEl) loaderEl.style.display = 'none'; }, 1400);
        }
        // Resume hero intro animations
        this._introEls.forEach(([el]) => { el.style.animationPlayState = 'running'; });
        this._p = 0;
        this._last = performance.now();
        return;
      }
      this._loadRaf = requestAnimationFrame(tick);
    };
    this._loadRaf = requestAnimationFrame(tick);
  }

  private initMagnetic() {
    const root = this.rootEl?.nativeElement;
    if (!root) return;
    root.querySelectorAll<HTMLElement>('[data-magnetic]').forEach(el => {
      const mv = (e: MouseEvent) => {
        const r = el.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${mx * 0.3}px,${my * 0.45}px)`;
      };
      const lv = () => { el.style.transform = 'translate(0,0)'; };
      el.addEventListener('mousemove', mv);
      el.addEventListener('mouseleave', lv);
      this._mag.push([el, mv, lv]);
    });
  }

  private initSpotlight() {
    const root = this.rootEl?.nativeElement;
    if (!root) return;
    this._spot = (e: MouseEvent) => {
      const r = root.getBoundingClientRect();
      const sp = this.spotEl?.nativeElement;
      if (sp) sp.style.transform = `translate3d(${e.clientX - r.left - 310}px,${e.clientY - r.top - 310}px,0)`;
    };
    root.addEventListener('mousemove', this._spot);
  }

  private initScrollReveal() {
    const root = this.rootEl?.nativeElement;
    if (!root) return;
    this._revealIO = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) {
          const el = en.target as HTMLElement;
          el.style.opacity = '1';
          el.style.transform = 'none';
          this._revealIO!.unobserve(el);
        }
      });
    }, { threshold: 0.12 });
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(el => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(34px)';
      el.style.transition = 'opacity .8s cubic-bezier(.16,1,.3,1),transform .8s cubic-bezier(.16,1,.3,1)';
      const delay = el.getAttribute('data-delay');
      if (delay) el.style.transitionDelay = delay;
      this._revealIO!.observe(el);
    });
  }

  private startTimelineScrubber() {
    const DUR = 8;
    this._p = 0;
    this._last = performance.now();
    const loop = (t: number) => {
      const dt = (t - this._last) / 1000;
      this._last = t;
      if (this.isPlaying) {
        this._p = (this._p + dt / DUR) % 1;
      }
      const head = this.headEl?.nativeElement;
      if (head) head.style.left = (this._p * 100) + '%';
      const tc = this.tcEl?.nativeElement;
      if (tc) {
        const total = this._p * DUR;
        const s = Math.floor(total);
        const f = Math.floor((total - s) * 30);
        tc.textContent = `00:00:0${s}:${String(f).padStart(2, '0')}`;
      }
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  }

  private initReelScroll() {
    const scEl = this.scrollerEl?.nativeElement;
    if (!scEl) return;
    this._onReelScroll = () => {
      const activeIdx = Math.max(0, Math.min(this.reelData.length - 1, Math.round(scEl.scrollTop / scEl.clientHeight)));

      // Pause any playing video that's scrolled away
      const videos = scEl.querySelectorAll<HTMLVideoElement>('video');
      videos.forEach((video, i) => {
        if (i !== activeIdx && !video.paused) {
          video.pause();
          this.zone.run(() => {
            this.reelPlaying[i] = false;
            this.reelPlaying = [...this.reelPlaying];
          });
        }
      });

      clearTimeout(this._reelScrollTimeout);
      this._reelScrollTimeout = setTimeout(() => {
        this.zone.run(() => { this.activeReel = activeIdx; });
      }, 150);
    };
    scEl.addEventListener('scroll', this._onReelScroll, { passive: true });
    // No autoplay on init — user must tap to play
  }

  goToReel(i: number) {
    const scEl = this.scrollerEl?.nativeElement;
    if (!scEl) return;
    scEl.scrollTo({ top: i * scEl.clientHeight, behavior: 'smooth' });
  }

  startReel(i: number) {
    const scEl = this.scrollerEl?.nativeElement;
    if (!scEl) return;
    const video = scEl.querySelectorAll<HTMLVideoElement>('video')[i];
    if (!video) return;
    video.play().catch(() => {});
    this.reelPlaying = this.reelPlaying.map((v, idx) => idx === i ? true : v);
  }

  pauseReel(i: number) {
    const scEl = this.scrollerEl?.nativeElement;
    if (!scEl) return;
    const video = scEl.querySelectorAll<HTMLVideoElement>('video')[i];
    if (!video) return;
    video.pause();
    this.reelPlaying = this.reelPlaying.map((v, idx) => idx === i ? false : v);
  }

  onSlideClick(i: number, e: MouseEvent) {
    if ((e.target as HTMLElement).closest('.reel-actions') || (e.target as HTMLElement).closest('.reel-caption') || (e.target as HTMLElement).closest('.reel-play-overlay')) {
      this.doubleTap(i, e);
      return;
    }
    this.doubleTap(i, e);
    if (this.reelPlaying[i]) this.pauseReel(i);
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    const knob = this.knobEl?.nativeElement;
    if (knob) knob.style.transform = this.isDark ? 'translateX(30px)' : 'translateX(0)';
  }

  togglePlay() {
    this.isPlaying = !this.isPlaying;
  }

  toggleLike(i: number) {
    this.liked = [...this.liked];
    this.liked[i] = !this.liked[i];
  }

  doubleTap(i: number, e: MouseEvent | TouchEvent) {
    const now = Date.now();
    const reel = (e.currentTarget as HTMLElement);
    if (now - this._lastTap < 330) {
      this.liked = [...this.liked];
      this.liked[i] = true;
      const r = reel.getBoundingClientRect();
      const x = e instanceof MouseEvent ? e.clientX : (e as TouchEvent).touches[0].clientX;
      const y = e instanceof MouseEvent ? e.clientY : (e as TouchEvent).touches[0].clientY;
      const h = document.createElement('div');
      h.textContent = '♥';
      h.style.cssText = `position:absolute;left:${x - r.left}px;top:${y - r.top}px;transform:translate(-50%,-50%);font-size:96px;color:#ff3040;pointer-events:none;z-index:30;animation:heartPop .9s ease forwards;text-shadow:0 10px 34px rgba(0,0,0,.5)`;
      reel.appendChild(h);
      setTimeout(() => h.remove(), 900);
      this._lastTap = 0;
    } else {
      this._lastTap = now;
    }
  }

  toggleTrack(i: number) {
    if (this.nowPlaying === i) {
      this._audio?.pause();
      this.nowPlaying = null;
      return;
    }

    this.nowPlaying = i;
    if (this._audio) {
      this._audio.currentTime = 0;
      this._audio.play().catch(() => {
        // Ignore play failures until user interacts.
      });
    }
  }

  setFilter(chip: string) {
    this.galleryFilter = chip;
  }

  setToolFilter(chip: string) {
    this.toolFilter = chip;
  }

  scrollReel(dir: number) {
    const scEl = this.scrollerEl?.nativeElement;
    if (!scEl) return;
    const next = Math.max(0, Math.min(this.reelData.length - 1, this.activeReel + dir));
    scEl.scrollTo({ top: next * scEl.clientHeight, behavior: 'smooth' });
  }

  fmtLikes(n: number, liked: boolean): string {
    const count = n + (liked ? 1 : 0);
    return count >= 1000 ? (count / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(count);
  }

  onLinkEnter(e: MouseEvent) {
    (e.currentTarget as HTMLElement).style.color = 'var(--accent)';
  }

  onLinkLeave(e: MouseEvent) {
    (e.currentTarget as HTMLElement).style.color = 'var(--text)';
  }

  scrollToSection(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }
}
