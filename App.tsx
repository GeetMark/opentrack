
import React, { useState, useEffect, useCallback } from 'react';
import { TrackedApp, AppStore, UpdateRecord } from './types';
import AppCard from './components/AppCard';
import AddAppModal from './components/AddAppModal';
import UpdateHistoryModal from './components/UpdateHistoryModal';
import { checkSingleAppUpdate } from './services/appsgmService';
import { Bell, Search, LayoutGrid, ListFilter, Github, Plus, RefreshCw, Smartphone, Rocket, ArrowUpCircle } from 'lucide-react';

const STORAGE_KEY = 'opentrack_apps';

const App: React.FC = () => {
  const [apps, setApps] = useState<TrackedApp[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedAppForHistory, setSelectedAppForHistory] = useState<TrackedApp | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);

  // Load apps from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setApps(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved apps");
      }
    }
  }, []);

  // Save apps whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
  }, [apps]);

  const handleAddApp = (newAppData: any) => {
    const newApp: TrackedApp = {
      id: crypto.randomUUID(),
      name: newAppData.name,
      packageName: newAppData.packageName,
      store: newAppData.store,
      iconUrl: newAppData.iconUrl,
      currentVersion: newAppData.currentVersion,
      latestVersion: newAppData.latestVersion,
      lastChecked: new Date().toISOString(),
      history: [
        {
          id: crypto.randomUUID(),
          version: newAppData.currentVersion,
          date: new Date().toLocaleDateString(),
          changelog: newAppData.changelog,
          important: false
        }
      ],
      isNewUpdateAvailable: false
    };

    setApps(prev => [newApp, ...prev]);
    setIsAddModalOpen(false);
  };

  const handleRefreshApp = useCallback(async (id: string) => {
    const app = apps.find(a => a.id === id);
    if (!app) return;

    const result = await checkSingleAppUpdate(app.name, app.store, app.currentVersion);
    
    if (result) {
      setApps(prev => prev.map(a => {
        if (a.id === id) {
          const hasUpdate = result.hasUpdate || result.latestVersion !== a.currentVersion;
          
          let updatedHistory = [...a.history];
          if (hasUpdate && result.latestVersion !== a.latestVersion) {
            updatedHistory = [
              {
                id: crypto.randomUUID(),
                version: result.latestVersion,
                date: new Date().toLocaleDateString(),
                changelog: result.changelog,
                important: result.changelog.toLowerCase().includes('security') || result.changelog.toLowerCase().includes('critical')
              },
              ...a.history
            ];
          }

          return {
            ...a,
            latestVersion: result.latestVersion,
            isNewUpdateAvailable: hasUpdate,
            lastChecked: new Date().toISOString(),
            history: updatedHistory
          };
        }
        return a;
      }));
    }
  }, [apps]);

  const handleRefreshAll = async () => {
    setIsRefreshingAll(true);
    for (const app of apps) {
      await handleRefreshApp(app.id);
    }
    setIsRefreshingAll(false);
  };

  const handleDeleteApp = (id: string) => {
    if (window.confirm("Are you sure you want to stop tracking this app?")) {
      setApps(prev => prev.filter(a => a.id !== id));
    }
  };

  const filteredApps = apps.filter(app => 
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    app.packageName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const updatesCount = apps.filter(a => a.isNewUpdateAvailable).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <Rocket size={20} />
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight text-slate-900">OpenTrack</h1>
                <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Update Monitor</p>
              </div>
            </div>

            <div className="hidden md:flex items-center bg-slate-100 rounded-full px-4 py-2 w-96">
              <Search className="text-slate-400 mr-2" size={18} />
              <input 
                type="text" 
                placeholder="Search tracked apps..." 
                className="bg-transparent border-none focus:ring-0 text-sm w-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-3">
              <button className="relative p-2 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
                <Bell size={20} />
                {updatesCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white font-bold">
                    {updatesCount}
                  </span>
                )}
              </button>
              <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
                <Github size={20} />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">My Dashboard</h2>
            <p className="text-slate-500 text-sm">Tracking {apps.length} apps across {new Set(apps.map(a => a.store)).size} stores.</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={handleRefreshAll}
              disabled={isRefreshingAll || apps.length === 0}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all disabled:opacity-50"
            >
              <RefreshCw className={isRefreshingAll ? 'animate-spin' : ''} size={18} />
              Check All
            </button>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="flex items-center gap-2 px-6 py-2 bg-indigo-600 rounded-xl text-sm font-bold text-white hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all"
            >
              <Plus size={18} />
              Track App
            </button>
          </div>
        </div>

        {/* Filters/Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
           <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
              <Smartphone size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Tracked Apps</p>
              <p className="text-xl font-bold">{apps.length}</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="bg-amber-50 p-3 rounded-lg text-amber-600">
              <ArrowUpCircle size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Updates Found</p>
              <p className="text-xl font-bold">{updatesCount}</p>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-lg text-green-600">
              <LayoutGrid size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">App Stores</p>
              <p className="text-xl font-bold">{new Set(apps.map(a => a.store)).size}</p>
            </div>
          </div>
           <div className="bg-white p-4 rounded-xl border border-slate-200 flex items-center gap-4">
            <div className="bg-slate-50 p-3 rounded-lg text-slate-600">
              <ListFilter size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase">Active Checks</p>
              <p className="text-xl font-bold">{apps.length > 0 ? '100%' : '0%'}</p>
            </div>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden mb-6">
          <div className="flex items-center bg-white border border-slate-200 rounded-xl px-4 py-3">
            <Search className="text-slate-400 mr-2" size={18} />
            <input 
              type="text" 
              placeholder="Search apps..." 
              className="bg-transparent border-none focus:ring-0 text-sm w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Grid */}
        {filteredApps.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-300">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 text-slate-400 mb-6">
              <Smartphone size={40} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No apps being tracked</h3>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto">Start by adding your favorite apps from Google Play, App Store, GitHub, or F-Droid to monitor their updates.</p>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
            >
              Add First App
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApps.map(app => (
              <AppCard 
                key={app.id} 
                app={app} 
                onRefresh={handleRefreshApp}
                onDelete={handleDeleteApp}
                onViewHistory={(app) => setSelectedAppForHistory(app)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Modals */}
      {isAddModalOpen && (
        <AddAppModal 
          onAdd={handleAddApp} 
          onClose={() => setIsAddModalOpen(false)} 
        />
      )}

      {selectedAppForHistory && (
        <UpdateHistoryModal 
          app={selectedAppForHistory} 
          onClose={() => setSelectedAppForHistory(null)} 
        />
      )}

      {/* Floating Action for Mobile */}
      <button 
        onClick={() => setIsAddModalOpen(true)}
        className="fixed bottom-6 right-6 md:hidden h-14 w-14 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center ring-4 ring-white"
      >
        <Plus size={24} />
      </button>
    </div>
  );
};

export default App;
