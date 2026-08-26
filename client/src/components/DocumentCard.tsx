import React from 'react';
import { FileText, Star, Trash2, ArrowRight, Calendar } from 'lucide-react';
import { Document } from '../types';

interface DocumentCardProps {
  doc: Document;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  doc,
  onOpen,
  onDelete,
  onToggleFavorite
}) => {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group flex flex-col justify-between h-48">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
              <FileText className="h-5 w-5" />
            </div>
            <h4 className="font-bold text-sm text-zinc-100 group-hover:text-white transition-colors truncate max-w-[140px]">
              {doc.title}
            </h4>
          </div>

          <div className="flex items-center gap-1.5 opacity-45 group-hover:opacity-100 transition-opacity">
            <button
              onClick={() => onToggleFavorite(doc.id)}
              className={`p-1.5 rounded-md hover:bg-zinc-900 transition-colors ${
                doc.favorite ? 'text-amber-500' : 'text-zinc-500'
              }`}
            >
              <Star className={`h-4 w-4 ${doc.favorite ? 'fill-amber-500' : ''}`} />
            </button>
            <button
              onClick={() => onDelete(doc.id)}
              className="p-1.5 rounded-md text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        <p className="text-xs text-zinc-400 mt-3 line-clamp-2 leading-relaxed">
          {doc.content ? doc.content.replace(/<[^>]*>/g, '').substring(0, 100) : 'Empty document. Start collaborating now...'}
        </p>
      </div>

      <div className="border-t border-zinc-900/60 pt-3 mt-4 flex items-center justify-between text-[10px] text-zinc-500">
        <div className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-zinc-600" />
          <span>Updated {new Date(doc.updatedAt).toLocaleDateString()}</span>
        </div>
        <button
          onClick={() => onOpen(doc.id)}
          className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
        >
          <span>Edit</span>
          <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
};
