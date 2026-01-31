
import React, { useState } from 'react';
import { AppStore } from '../types';
import { X, Search, Loader2, Plus, Globe, Smartphone, Github, Package } from 'lucide-react';
import { fetchAppMetadata } from '../services/appsgmService';

interface AddAppModalProps {
  onAdd: (appData: any) => void;
  onClose: () => void;
}

const AddAppModal: React.FC<AddAppModalProps> = ({ onAdd, onClose }) => {
  const [query, setQuery] = useState('');
  const [store, setStore] = useState<AppStore>(AppStore.APP_STORE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    
    const result = await fetchAppMetadata(query, store);
    
    if (result) {
      onAdd({
        name: result.name,
        packageName: query.includes('.') ? query : result.name.toLowerCase().replace(/\s+/g, '.'),
        store,
        iconUrl: result.iconUrl || '',
        currentVersion: result.version,
        latestVersion: result.version,
        changelog: result.changelog
      });
    } else {
      setError('Could not find app information via Appsgm. Please check the name or identifier.');
    }
    setLoading(false);
  };

  const storeOptions = [
    { type: AppStore.APP_STORE, icon: Globe, label: 'App Store' },
    { type: AppStore.GOOGLE_PLAY, icon: Smartphone, label: 'Google Play' },
    { type: AppStore.GITHUB, icon: Github, label: 'GitHub' },
    { type: AppStore.FDROID, icon: Package, label: 'F-Droid' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Track New App</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSearch} className="p-6 space-y-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700">Source Store</label>
            <div className="grid grid-cols-2 gap-2">
              {storeOptions.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => setStore(opt.type)}
                  className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                    store === opt.type 
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600' 
                      : 'border-slate-200 hover:border-slate-300 text-slate-600'
                  }`}
                >
                  <opt.icon size={18} />
                  <span className="text-sm font-medium">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700">App Name or ID</label>
            <div className="relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={store === AppStore.APP_STORE ? "e.g. Instagram or id389801252" : "e.g. WhatsApp or com.whatsapp"}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                required
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={20} /> Searching via Appsgm...
              </>
            ) : (
              <>
                <Plus size={20} /> Add to Tracker
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddAppModal;
