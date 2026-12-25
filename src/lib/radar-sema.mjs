/**
 * Radar bülteninin frontmatter şeması. content.config.ts ile
 * scripts/check-radar.mjs aynı şemayı buradan okuyor: kapı, build'in
 * reddedeceği bir alanı yayına almadan önce yakalasın ve yalnız o dosya
 * kuyrukta kalsın (25 Ara 2026: tek dosyadaki revenue_source değeri
 * build'i ve o günün beş bültenini birden durdurdu).
 *
 * Düz .mjs, çünkü kapı Node'da TypeScript'siz koşuyor.
 */
import { z } from 'astro/zod';

export const radarAlanlar = z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    generator: z.string().default('Gemini Spark'),
    promptVersion: z.string().optional(),

    // — Sınıflandırma —
    // Yalnızca GEZİNMEYE yarayanlar duruyor. status, defensibility ve
    // core_stack kaldırıldı: üç vakalı bir yazıda tek bir "durum" ya da
    // "yığın" hangi vakayı anlatıyor belirsizdi, ve bülten bir veritabanı
    // değil — hikâye anlatıyor.
    category: z.string().optional(),
    topics: z.array(z.string()).default([]),
    revenue_source: z.enum(['platform', 'interview', 'self_reported', 'developer_blog', 'estimated', 'unknown']).optional(),
    /** GitHub Radar: projenin yaşam belirtisi, 0-10; ondalık olabilir ("9.2"). Ajanın tahmini; künyede öyle yazıyor. */
    health_score: z.coerce.number().min(0).max(10).optional(),
    /** Makale Bülteni: production'a hazırlık, 0-10. Ajanın tahmini. */
    readiness_score: z.coerce.number().min(0).max(10).optional(),
    /**
     * Konu kimliği — tekrar seçimi kapı buradan yakalar (seri içinde tek olmalı).
     * Makale Bülteni: arXiv numarası (sürümsüz). Diğer seriler için ileride
     * repo / oyun / şirket alanı aynı mantıkla gelir.
     */
    arxiv: z.string().regex(/^\d{4}\.\d{4,5}$/).optional(),
    repo: z.string().optional(),                 // GitHub Radar: owner/name
    game: z.string().optional(),                 // Indie: oyun adı (kebab)
    game_genre: z.string().optional(),           // Indie: tür, İngilizce kısa ("Roguelike")
    subjects: z.array(z.string()).optional(),    // Solo/SaaS: üç vakanın ürün adı (kebab)

    draft: z.boolean().default(false),
  });
