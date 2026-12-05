/**
 * /uses araç föyü — veri olarak.
 *
 * Kaynak: 5 Ara 2026'da Cemal'in Mac'inden alınan envanter (Dock, kurulu
 * uygulamalar, Homebrew, oh-my-zsh eklentileri, VS Code eklentileri, ajan
 * oturum sayıları). Kurulu olmayan bir araç buraya yazılmaz.
 * Kişisel uygulamalar (oyun, dini, aile) bilerek dışarıda.
 *
 * Sayfa yalnızca Türkçe yayında; metinler düz string.
 */
/** icon: simple-icons dışa aktarma adı (siClaude gibi). Yoksa monogram. primary: çalışma şeklini değiştiren araç. */
export interface Arac { name: string; why: string; url?: string; icon?: string; primary?: boolean }
export interface Grup { id: string; label: string; items: Arac[] }

/** Ajan oturum sayıları — yerel oturum kayıtlarından sayıldı. */
export const KULLANIM = {
  tarih: '2026-12-05',
  satirlar: [
    { name: 'Claude Code', toplam: 3060, son30: 2540, not: 'son 30 günde 2.540' },
    { name: 'Codex CLI', toplam: 9 },
    { name: 'Gemini CLI', toplam: 8 },
  ],
};

/** Kurulu ama asıl işi yapmayanlar. Tek satırda geçiyor. */
export const DENEMELER = ['Kiro', 'Devin', 'OpenCode', 'OpenWork'];

export const USES: Grup[] = [
  {
    id: 'ajanlar', label: 'Ajanlar',
    items: [
      { name: 'Claude Code', icon: 'siClaude', primary: true, url: 'https://claude.com/claude-code',
        why: 'İşin neredeyse tamamını terminalde bununla yapıyorum, bu site de kendi projelerim de dahil.' },
      { name: 'Multica',
        why: 'Birden fazla ajanı aynı anda koşturmak için; her işe ayrı bir worktree açıyor, makinedeki yüzlerce proje klasörünün çoğu da ondan.' },
      { name: 'Codex CLI', url: 'https://github.com/openai/codex',
        why: 'Kurulu ve ara sıra açıyorum ama sayıya bakınca "kullanıyorum" demek biraz iddialı olur.' },
      { name: 'Gemini CLI', icon: 'siGooglegemini', url: 'https://github.com/google-gemini/gemini-cli',
        why: 'Codex ile aynı durumda, arada bir başka bir model ne diyor diye bakıyorum.' },
      { name: 'Antigravity',
        why: 'Google\'ın ajanlı editörü, Dock\'ta duruyor ama Claude Code\'un yanında küçük kalıyor.' },
      { name: 'Claude, ChatGPT, Gemini uygulamaları', icon: 'siAnthropic',
        why: 'Kod dışındaki sorular için masaüstü uygulamaları, üçü de Dock\'ta.' },
    ],
  },
  {
    id: 'ajanin-eli', label: 'Ajanın elindekiler',
    items: [
      { name: 'Kendi skill\'lerim',
        why: 'Tekrar eden her işi bir skill\'e çeviriyorum: kendi yazım sesim, Türkçe yazım denetimi, karar verirken kullandığım bir masa, araştırma, kâtiplik. Ajan bir kere öğreniyor, ben bir daha anlatmıyorum.' },
      { name: 'Astro MCP', icon: 'siAstro', url: 'https://docs.astro.build',
        why: 'Bu site Astro ile yapılı; ajan sürüm notlarını tahmin etmesin, belgeden okusun diye.' },
      { name: 'ElevenLabs ve Suno', icon: 'siElevenlabs',
        why: 'Ses ve müzik üretimi için MCP olarak bağlı, daha çok deneme aşamasında.' },
      { name: 'Hindsight',
        why: 'Ajanlara kalıcı hafıza veriyor; makinede yerel koşuyor, her projenin kendi bankası var.' },
    ],
  },
  {
    id: 'terminal', label: 'Terminal',
    items: [
      { name: 'iTerm2', icon: 'siIterm2', url: 'https://iterm2.com', why: 'Her şeyin içinde döndüğü pencere.' },
      { name: 'zsh ve oh-my-zsh', icon: 'siZsh', url: 'https://ohmyz.sh',
        why: 'Varsayılan tema; eklenti olarak fzf-tab, otomatik öneri, sözdizimi renklendirme, git ve asdf.' },
      { name: 'fzf', url: 'https://github.com/junegunn/fzf', why: 'Liste olan her şey için: geçmiş, dosya, dal.' },
      { name: 'ripgrep', url: 'https://github.com/BurntSushi/ripgrep', why: 'Arama için, ajanlar da bunu kullanıyor.' },
      { name: 'gh', icon: 'siGithub', url: 'https://cli.github.com', why: 'GitHub\'la ilgili her şey, tarayıcı açmadan.' },
      { name: 'tmux', icon: 'siTmux', url: 'https://github.com/tmux/tmux', why: 'Uzun süren işleri arkada bırakmak için.' },
      { name: 'repomix', url: 'https://github.com/yamadashy/repomix', why: 'Bir depoyu tek dosyaya döküp modele vermek gerektiğinde.' },
      { name: 'ffmpeg', icon: 'siFfmpeg', url: 'https://ffmpeg.org', why: 'Ses ve video ile ilgili ne varsa; komutlarını ben değil ajan hatırlıyor.' },
    ],
  },
  {
    id: 'editor', label: 'Editör',
    items: [
      { name: 'VS Code', url: 'https://code.visualstudio.com',
        why: 'Artık yazmaktan çok okumak için açıyorum. İçinde Claude Code ve Codex eklentileri, bir de Mermaid, PostgreSQL ve MongoDB.' },
      { name: 'Cursor', icon: 'siCursor', url: 'https://cursor.com', why: 'Kurulu ama eklentisi bile yok, ajan terminale geçince yeri kalmadı.' },
    ],
  },
  {
    id: 'ortam', label: 'Diller ve ortam',
    items: [
      { name: 'Node ve pnpm', icon: 'siPnpm', url: 'https://pnpm.io', why: 'Web tarafı ve bu site.' },
      { name: 'Python ve uv', icon: 'siPython', url: 'https://docs.astral.sh/uv/', why: 'Betikler ve veri işleri için, ortamı uv kuruyor.' },
      { name: 'Java', icon: 'siOpenjdk', url: 'https://openjdk.org', why: 'İşte kullandığımız dil; Spring, Kafka ve mikroservisler.' },
      { name: 'Go', icon: 'siGo', url: 'https://go.dev', why: 'Kurulu, ara sıra açıyorum.' },
      { name: 'asdf', url: 'https://asdf-vm.com', why: 'Hangi projede hangi sürüm, o hatırlıyor.' },
      { name: 'Supabase', icon: 'siSupabase', url: 'https://supabase.com', why: 'Kendi projelerimin veritabanı tarafı.' },
      { name: 'Android Studio', icon: 'siAndroidstudio', url: 'https://developer.android.com/studio', why: 'Mobil projeler için, emülatör ve SDK burada.' },
      { name: 'Google Cloud CLI', icon: 'siGooglecloud', url: 'https://cloud.google.com/sdk', why: 'Bulut tarafındaki işler için.' },
    ],
  },
  {
    id: 'masa', label: 'Masanın geri kalanı',
    items: [
      { name: 'MacBook Pro', icon: 'siApple', why: 'M1 Pro, 16 GB, macOS 26. Bu katmanı artık pek düşünmüyorum.' },
      { name: 'Obsidian', icon: 'siObsidian', url: 'https://obsidian.md', why: 'Henüz yayına hazır olmayan notlar.' },
      { name: 'Notion', icon: 'siNotion', url: 'https://notion.so', why: 'Başkalarıyla paylaşılan notlar.' },
      { name: 'Zotero', icon: 'siZotero', url: 'https://www.zotero.org', why: 'Makaleler ve kaynaklar.' },
      { name: 'Bitwarden', icon: 'siBitwarden', url: 'https://bitwarden.com', why: 'Şifreler.' },
      { name: 'Chrome ve Firefox', icon: 'siFirefox', why: 'İkisi de Dock\'ta, ikisi de açık.' },
    ],
  },
];
