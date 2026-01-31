
import React from 'react';
import { TrackedApp } from '../types';
import { X, Calendar, Tag } from 'lucide-react';

interface UpdateHistoryModalProps {
  app: TrackedApp;
  onClose: () => void;
}

const UpdateHistoryModal: React.FC<UpdateHistoryModalProps> = ({ app, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
          <div className="flex items-center gap-4">
             <img 
              src={app.iconUrl || `https://picsum.photos/seed/${app.id}/80/80`} 
              alt={app.name} 
              className="h-12 w-12 rounded-xl object-cover border"
            />
            <div>
              <h2 className="text-xl font-bold text-slate-900">{app.name}</h2>
              <p className="text-sm text-slate-500">Version History & Changelogs</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          <div className="space-y-6">
            {app.history.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-slate-500">No update history found for this app.</p>
              </div>
            ) : (
              app.history.map((record, idx) => (
                <div key={record.id} className="relative pl-8">
                  {/* Timeline Line */}
                  {idx !== app.history.length - 1 && (
                    <div className="absolute left-[11px] top-6 bottom-[-24px] w-0.5 bg-slate-200"></div>
                  )}
                  {/* Timeline Dot */}
                  <div className={`absolute left-0 top-1.5 h-6 w-6 rounded-full border-4 border-white shadow-sm flex items-center justify-center ${record.important ? 'bg-indigo-600' : 'bg-slate-300'}`}>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">
                          <Tag size={12} /> {record.version}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar size={12} /> {record.date}
                        </span>
                      </div>
                      {record.important && (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2 py-0.5 rounded uppercase">Critical Update</span>
                      )}
                    </div>
                    <div className="prose prose-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                      {record.changelog}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpdateHistoryModal;
