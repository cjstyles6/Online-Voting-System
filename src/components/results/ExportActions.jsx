import { FileText, Download, Share2, Printer } from 'lucide-react';

export function ExportActions() {
  return (
    <div className="flex flex-wrap gap-2">
      <button className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
        <FileText className="w-4 h-4 mr-2 text-slate-500" />
        PDF Report
      </button>
      <button className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
        <Download className="w-4 h-4 mr-2 text-slate-500" />
        Raw Data (CSV)
      </button>
      <button className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
        <Printer className="w-4 h-4 mr-2 text-slate-500" />
        Print
      </button>
      <button className="flex items-center px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
        <Share2 className="w-4 h-4 mr-2 text-slate-500" />
        Share
      </button>
    </div>
  );
}
