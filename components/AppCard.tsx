
import React from 'react';
import { TrackedApp, AppStore } from '../types';
import { RefreshCw, ExternalLink, History, Trash2, ArrowUpCircle } from 'lucide-react';

interface AppCardProps {
  app: TrackedApp;
  onRefresh: (id: string) => void;
  onDelete: (id: string) => void;
  onViewHistory: (app: TrackedApp) => void;
}

const AppCard: React.FC<AppCardProps> = ({ app, onRefresh, onDelete, onViewHistory }) => {
  const getStoreBadgeColor = (store: AppStore) => {
    switch (store) {
      case AppStore.APP_STORE: return 'bg-blue-100 text-blue-700';
      case AppStore.GOOGLE_PLAY: return 'bg-green-100 text-green-700';
      case AppStore.GITHUB: return 'bg-gray-100 text-gray-700';
      case AppStore.FDROID: return 'bg-orange-100 text-orange-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div className={`relative bg-white rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${app.isNewUpdateAvailable ? 'border-indigo-400 ring-1 ring-indigo-400' : 'border-slate-200'}`}>
      {app.isNewUpdateAvailable && (
        <div className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg animate-bounce">
          <ArrowUpCircle size={18} />
        </div>
      )}

      <div className="flex items-start gap-4">
        <img 
          src={app.iconUrl || `https://picsum.photos/seed/${app.id}/80/80`} 
          alt={app.name} 
          className="h-16 w-16 rounded-2xl object-cover bg-slate-50 border"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-bold text-slate-900 truncate">{app.name}</h3>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${getStoreBadgeColor(app.store)}`}>
              {app.store}
            </span>
          </div>
          <p className="text-sm text-slate-500 font-mono truncate">{app.packageName}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="bg-slate-50 rounded-lg p-3">
          <p className="text-[10px] uppercase font-bold text-slate-400 mb-1">Current</p>
          <p className="text-sm font-semibold text-slate-700">{app.currentVersion}</p>
        </div>
        <div className={`rounded-lg p-3 ${app.isNewUpdateAvailable ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-50 text-slate-700'}`}>
          <p className="text-[10px] uppercase font-bold opacity-60 mb-1">Latest</p>
          <p className="text-sm font-semibold">{app.latestVersion}</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-100">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onRefresh(app.id)}
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Check for updates"
          >
            <RefreshCw size={18} />
          </button>
          <button 
            onClick={() => onViewHistory(app)}
            className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
            title="Update history"
          >
            <History size={18} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button 
             onClick={() => onDelete(app.id)}
            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={18} />
          </button>
          <a 
            href="#" 
            className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg transition-colors"
          >
            View Store <ExternalLink size={14} />
          </a>
        </div>
      </div>
    </div>
  );
};

export default AppCard;
