import type { RestaurantConfig } from './types';

/** Slug del locale richiesto via URL (?locale=...). Vuoto = locale predefinito del server. */
export function urlLocale(): string {
  return new URLSearchParams(window.location.search).get('locale') || '';
}

export async function fetchRestaurant(slug = urlLocale()): Promise<RestaurantConfig> {
  const res = await fetch(slug ? `/api/restaurant?slug=${encodeURIComponent(slug)}` : '/api/restaurant');
  if (!res.ok) throw new Error('Errore server');
  return (await res.json()) as RestaurantConfig;
}

/** Applica colori, caratteri e titolo del locale caricato. */
export function applyBranding(r: RestaurantConfig, title = r.branding.documentTitle) {
  const t = r.branding.theme;
  const root = document.documentElement.style;
  const vars: Record<string, string> = {
    '--font-display': t.fontDisplay,
    '--font-body': t.fontBody,
    '--bg-canvas': t.canvas,
    '--bg-subtle': t.subtle,
    '--bg-hero': t.heroBg,
    '--bg-hero-glow': t.heroGlow,
    '--brand-ember': t.accent,
    '--brand-ember-hover': t.accentHover,
    '--brand-ember-soft': t.accentSoft,
    '--brand-ember-border': t.accentBorder,
    '--shadow-ember': `0 10px 24px -4px ${t.accentShadow}`,
    '--brand-gold': t.gold,
    '--brand-gold-soft': t.goldSoft,
    '--brand-gold-ink': t.goldInk,
  };
  Object.entries(vars).forEach(([k, v]) => root.setProperty(k, v));
  document.title = title;
  let link = document.getElementById('brand-fonts') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = 'brand-fonts';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== t.googleFontsHref) link.href = t.googleFontsHref;
}

