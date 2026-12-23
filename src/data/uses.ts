/**
 * /uses araç föyü — veri olarak.
 *
 * Kaynak: 5 Ara 2026'da Cemal'in Mac'inden alınan envanter (Dock, kurulu
 * uygulamalar, Homebrew, oh-my-zsh eklentileri, VS Code eklentileri, ajan
 * oturum sayıları). Kurulu olmayan bir araç buraya yazılmaz.
 * Kişisel uygulamalar (oyun, dini, aile) bilerek dışarıda.
 *
 * İngilizce metinler `en` (araç) ve `labelEn` (grup) alanlarında.
 */
/** icon: simple-icons dışa aktarma adı (siClaude gibi). Yoksa monogram. primary: çalışma şeklini değiştiren araç. */
export interface Arac { name: string; nameEn?: string; why: string; en: string; url?: string; icon?: string; primary?: boolean }
export interface Grup { id: string; label: string; labelEn: string; items: Arac[]; /** Artık kullanılmayan araçlar; üstteki yığın şeridine girmez. */ birakilan?: boolean }

/** Ajan oturum sayıları — yerel oturum kayıtlarından sayıldı. */
export const KULLANIM = {
  tarih: '2026-12-05',
  satirlar: [
    { name: 'Claude Code', toplam: 3060, son30: 2540, not: 'son 30 günde 2.540', notEn: '2,540 in the last 30 days' },
    { name: 'Codex CLI', toplam: 9 },
    { name: 'Gemini CLI', toplam: 8 },
  ],
};

/** Kurulu ama asıl işi yapmayanlar. Tek satırda geçiyor. */
export const DENEMELER = ['Kiro', 'Devin', 'OpenCode', 'OpenWork'];

export const USES: Grup[] = [
  {
    id: 'ajanlar', label: 'Ajanlar', labelEn: 'Agents',
    items: [
      { name: 'Claude Code', icon: 'siClaude', primary: true, url: 'https://claude.com/claude-code',
        why: 'İşin neredeyse tamamını terminalde bununla yapıyorum, bu site de kendi projelerim de dahil.', en: "I do almost all of my work with this in the terminal, including this site and my own projects." },
      { name: 'Codex CLI', url: 'https://github.com/openai/codex',
        why: 'Kurulu ve ara sıra açıyorum ama sayıya bakınca "kullanıyorum" demek biraz iddialı olur.', en: "Installed and I open it now and then, but looking at the numbers, saying \"I use it\" would be a stretch." },
      { name: 'Gemini CLI', icon: 'siGooglegemini', url: 'https://github.com/google-gemini/gemini-cli',
        why: 'Codex ile aynı durumda, arada bir başka bir model ne diyor diye bakıyorum.', en: "Same as Codex. Once in a while I check what another model says." },
      { name: 'Antigravity',
        why: 'Google\'ın ajanlı editörü, Dock\'ta duruyor ama Claude Code\'un yanında küçük kalıyor.', en: "Google's agentic editor. It sits in the Dock, but next to Claude Code it stays small." },
      { name: 'Claude, ChatGPT, Gemini uygulamaları', nameEn: 'Claude, ChatGPT and Gemini apps', icon: 'siAnthropic',
        why: 'Kod dışındaki sorular için masaüstü uygulamaları, üçü de Dock\'ta.', en: "Desktop apps for questions outside code, all three in the Dock." },
    ],
  },
  {
    id: 'ajanin-eli', label: 'Ajanın elindekiler', labelEn: 'What the agent has at hand',
    items: [
      { name: 'Kendi skill\'lerim', nameEn: 'My own skills',
        why: 'Tekrar eden her işi bir skill\'e çeviriyorum: kendi yazım sesim, Türkçe yazım denetimi, karar verirken kullandığım bir masa, araştırma, kâtiplik. Ajan bir kere öğreniyor, ben bir daha anlatmıyorum.', en: "I turn every repeated job into a skill: my own writing voice, Turkish writing checks, a desk I use when making decisions, research, note taking. The agent learns it once and I don't explain it again." },
      { name: 'Astro MCP', icon: 'siAstro', url: 'https://docs.astro.build',
        why: 'Bu site Astro ile yapılı; ajan sürüm notlarını tahmin etmesin, belgeden okusun diye.', en: "This site is built with Astro, so the agent reads the release notes from the docs instead of guessing them." },
      { name: 'ElevenLabs ve Suno', nameEn: 'ElevenLabs and Suno', icon: 'siElevenlabs',
        why: 'Ses ve müzik üretimi için MCP olarak bağlı, daha çok deneme aşamasında.', en: "Connected as MCP for voice and music generation, mostly at the trial stage." },
      { name: 'Hindsight',
        why: 'Ajanlara kalıcı hafıza veriyor; makinede yerel koşuyor, her projenin kendi bankası var.', en: "Gives agents a lasting memory. It runs locally on the machine and every project has its own bank." },
    ],
  },
  {
    id: 'terminal', label: 'Terminal', labelEn: 'Terminal',
    items: [
      { name: 'iTerm2', icon: 'siIterm2', url: 'https://iterm2.com', why: 'Her şeyin içinde döndüğü pencere.', en: "The window where everything happens." },
      { name: 'zsh ve oh-my-zsh', nameEn: 'zsh and oh-my-zsh', icon: 'siZsh', url: 'https://ohmyz.sh',
        why: 'Varsayılan tema; eklenti olarak fzf-tab, otomatik öneri, sözdizimi renklendirme, git ve asdf.', en: "Default theme; plugins are fzf-tab, autosuggestions, syntax highlighting, git and asdf." },
      { name: 'fzf', url: 'https://github.com/junegunn/fzf', why: 'Liste olan her şey için: geçmiş, dosya, dal.', en: "For anything that is a list: history, files, branches." },
      { name: 'ripgrep', url: 'https://github.com/BurntSushi/ripgrep', why: 'Arama için, ajanlar da bunu kullanıyor.', en: "For search. The agents use it too." },
      { name: 'gh', icon: 'siGithub', url: 'https://cli.github.com', why: 'GitHub\'la ilgili her şey, tarayıcı açmadan.', en: "Everything about GitHub without opening a browser." },
      { name: 'tmux', icon: 'siTmux', url: 'https://github.com/tmux/tmux', why: 'Uzun süren işleri arkada bırakmak için.', en: "For leaving long jobs running in the background." },
      { name: 'repomix', url: 'https://github.com/yamadashy/repomix', why: 'Bir depoyu tek dosyaya döküp modele vermek gerektiğinde.', en: "When I need to dump a repo into one file and give it to a model." },
      { name: 'ffmpeg', icon: 'siFfmpeg', url: 'https://ffmpeg.org', why: 'Ses ve video ile ilgili ne varsa; komutlarını ben değil ajan hatırlıyor.', en: "Anything about audio and video. The agent remembers the commands, not me." },
    ],
  },
  {
    id: 'editor', label: 'Editör', labelEn: 'Editor',
    items: [
      { name: 'VS Code', url: 'https://code.visualstudio.com',
        why: 'Artık yazmaktan çok okumak için açıyorum. İçinde Claude Code ve Codex eklentileri, bir de Mermaid, PostgreSQL ve MongoDB.', en: "These days I open it more for reading than writing. It has the Claude Code and Codex extensions, plus Mermaid, PostgreSQL and MongoDB." },
      { name: 'Cursor', icon: 'siCursor', url: 'https://cursor.com', why: 'Kurulu ama eklentisi bile yok, ajan terminale geçince yeri kalmadı.', en: "Installed but without even an extension. Once the agent moved to the terminal there was no place left for it." },
    ],
  },
  {
    id: 'ortam', label: 'Diller ve ortam', labelEn: 'Languages and environment',
    items: [
      { name: 'Node ve pnpm', nameEn: 'Node and pnpm', icon: 'siPnpm', url: 'https://pnpm.io', why: 'Web tarafı ve bu site.', en: "The web side and this site." },
      { name: 'Python ve uv', nameEn: 'Python and uv', icon: 'siPython', url: 'https://docs.astral.sh/uv/', why: 'Betikler ve veri işleri için, ortamı uv kuruyor.', en: "For scripts and data work; uv sets up the environment." },
      { name: 'Java', icon: 'siOpenjdk', url: 'https://openjdk.org', why: 'İşte kullandığımız dil; Spring, Kafka ve mikroservisler.', en: "The language we use at work: Spring, Kafka and microservices." },
      { name: 'Go', icon: 'siGo', url: 'https://go.dev', why: 'Kurulu, ara sıra açıyorum.', en: "Installed, I open it now and then." },
      { name: 'asdf', url: 'https://asdf-vm.com', why: 'Hangi projede hangi sürüm, o hatırlıyor.', en: "It remembers which version goes with which project." },
      { name: 'Supabase', icon: 'siSupabase', url: 'https://supabase.com', why: 'Kendi projelerimin veritabanı tarafı.', en: "The database side of my own projects." },
      { name: 'Android Studio', icon: 'siAndroidstudio', url: 'https://developer.android.com/studio', why: 'Mobil projeler için, emülatör ve SDK burada.', en: "For mobile projects; the emulator and the SDK live here." },
      { name: 'Google Cloud CLI', icon: 'siGooglecloud', url: 'https://cloud.google.com/sdk', why: 'Bulut tarafındaki işler için.', en: "For work on the cloud side." },
    ],
  },
  {
    id: 'masa', label: 'Masanın geri kalanı', labelEn: 'The rest of the desk',
    items: [
      { name: 'MacBook Pro', icon: 'siApple', why: 'M1 Pro, 16 GB, macOS 26. Bu katmanı artık pek düşünmüyorum.', en: "M1 Pro, 16 GB, macOS 26. I don't think about this layer much anymore." },
      { name: 'Obsidian', icon: 'siObsidian', url: 'https://obsidian.md', why: 'Henüz yayına hazır olmayan notlar.', en: "Notes that aren't ready to publish yet." },
      { name: 'Notion', icon: 'siNotion', url: 'https://notion.so', why: 'Başkalarıyla paylaşılan notlar.', en: "Notes shared with other people." },
      { name: 'Zotero', icon: 'siZotero', url: 'https://www.zotero.org', why: 'Makaleler ve kaynaklar.', en: "Papers and sources." },
      { name: 'Bitwarden', icon: 'siBitwarden', url: 'https://bitwarden.com', why: 'Şifreler.', en: "Passwords." },
      { name: 'Chrome ve Firefox', nameEn: 'Chrome and Firefox', icon: 'siFirefox', why: 'İkisi de Dock\'ta, ikisi de açık.', en: "Both are in the Dock, both are open." },
    ],
  },
  {
    id: 'biraktiklarim', label: 'Kullanmayı bıraktıklarım', labelEn: 'What I stopped using', birakilan: true,
    items: [
      { name: 'Multica',
        why: 'Birden fazla ajanı aynı anda koşturmak için kullanıyordum, her işe ayrı bir worktree açıyordu.', en: "I used it to run several agents at the same time. It opened a separate worktree for every job." },
    ],
  },
];
