import { Route, Routes, Navigate } from 'react-router-dom';
import { CatalogProvider, useCatalog } from './catalog';
import { PrefsContext, usePrefsProvider } from './store';
import { I18nProvider } from './i18n';
import { Footer, Header } from './components/layout';
import Home from './pages/Home';
import Games from './pages/Games';
import GameDetail from './pages/GameDetail';
import Player from './pages/Player';
import Admin from './pages/Admin';
import { CategoriesPage, FavoritesPage, HistoryPage, ImprintPage, PrivacyPage, SearchPage, SettingsPage } from './pages/MiscPages';
import AdSlot from './components/misc';
import type { Settings } from './types';
import { useEffect } from 'react';

function Shell() {
  const { loading, settings } = useCatalog();
  useEffect(() => {
    if (settings?.fontFamily) document.body.style.fontFamily = settings.fontFamily;
    if (settings?.primaryColor) document.documentElement.style.setProperty('--accent', settings.primaryColor);
  }, [settings]);
  if (loading) return <div className="grid min-h-[60vh] place-items-center text-muted">MidoGameVerse …</div>;
  if (settings?.maintenance) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="text-5xl">🛠️</div>
        <h1 className="mt-4 text-2xl font-black">MidoGameVerse</h1>
        <p className="mt-2 text-muted">Wartungsarbeiten — wir sind bald zurück. / Maintenance in progress. / صيانة</p>
      </div>
    );
  }
  return (
    <>
      <Header />
      <div className="lg:pl-60">
      <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-24 lg:pb-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/games" element={<Games />} />
          <Route path="/category/:slug" element={<Games />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/game/:slug" element={<GameDetail />} />
          <Route path="/play/:slug" element={<Player />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/imprint" element={<ImprintPage />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/admin/games" element={<Admin initialTab="games" />} />
          <Route path="/admin/import" element={<Admin initialTab="import" />} />
          <Route path="/admin/design" element={<Admin initialTab="design" />} />
          <Route path="/admin/homepage" element={<Admin initialTab="homepage" />} />
          <Route path="/admin/ads" element={<Admin initialTab="ads" />} />
          <Route path="/admin/seo" element={<Admin initialTab="seo" />} />
          <Route path="/admin/system" element={<Admin initialTab="system" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <AdSlot position="sidebar" />
      </main>
      <Footer />
      </div>
    </>
  );
}

export default function App({ defaultSettings }: { defaultSettings?: Settings | null }) {
  const prefs = usePrefsProvider(defaultSettings ?? null);
  return (
    <PrefsContext.Provider value={prefs}>
      <CatalogProvider>
        <Inner />
      </CatalogProvider>
    </PrefsContext.Provider>
  );
}

function Inner() {
  const { translations } = useCatalog();
  return (
    <I18nProvider translations={translations}>
      <Shell />
    </I18nProvider>
  );
}
