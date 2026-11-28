import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import QuotaBar from '../components/QuotaBar';
import UploadZone from '../components/UploadZone';
import FileGrid from '../components/FileGrid';
import { supabase } from '../lib/supabase';
import { FolderPlus, Search, LogOut } from 'lucide-react';
import { apiUrl } from '../lib/api';

const QUOTA = 2 * 1024 ** 4; // 2TB in bytes

function formatBytes(b){ if(!b) return '0 B'; const u=['B','KB','MB','GB','TB']; let i=0,v=b; while(v>=1024&&i<u.length-1){v/=1024;i++;} return `${v.toFixed(1)} ${u[i]}`; }

export default function Dashboard() {
  const { user } = useAuth();
  const [files, setFiles] = useState([]);
  const [used, setUsed] = useState(0);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchFiles = async () => {
    try {
      const res = await fetch(apiUrl(`/api/files?user_id=${user.id}&tab=${tab}&search=${encodeURIComponent(search)}`));
      if (!res.ok) throw new Error('فشل تحميل الملفات');
      const data = await res.json();
      setFiles(data || []);
      const quotaRes = await fetch(apiUrl(`/api/quota?user_id=${user.id}`));
      const quotaData = quotaRes.ok ? await quotaRes.json() : {};
      setUsed(quotaData?.used || 0);
    } catch(e){
      setErrorMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{ if(user) fetchFiles(); }, [user, tab, search]);

  const handleUpload = async (file) => {
    setErrorMsg('');
    const MAX_SIZE = 4 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      setErrorMsg(`الملف أكبر من الحد المسموح 4MB: ${file.name}`);
      return;
    }
    setUploading(prev => [...prev, { name: file.name, progress: 0 }]);
    try {
      const res = await fetch(apiUrl('/api/upload'), { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ user_id: user.id, name: file.name, size: file.size, mime_type: file.type, base64: file.base64 }) });
      const contentType = res.headers.get('content-type') || '';
      let errMsg = 'فشل الرفع';
      if (!res.ok) {
        if (contentType.includes('application/json')) {
          const err = await res.json();
          errMsg = err.error || errMsg;
        } else {
          const text = await res.text();
          errMsg = text.slice(0, 200);
        }
        throw new Error(errMsg);
      }
      await fetchFiles();
    } catch(e){
      setErrorMsg(e.message);
    } finally {
      setUploading(prev => prev.filter(u => u.name !== file.name));
    }
  };

  const handleDelete = async (id) => {
    await fetch(apiUrl('/api/files'), { method:'DELETE', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id, user_id: user.id }) });
    fetchFiles();
  };

  const handleDownload = async (f) => {
    const res = await fetch(apiUrl(`/api/download?path=${encodeURIComponent(f.storage_path)}`));
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = f.name; a.click();
  };

  const handleShare = async (f) => {
    const res = await fetch(apiUrl('/api/share'), { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ file_id: f.id, user_id: user.id }) });
    const { token } = await res.json();
    navigator.clipboard.writeText(`${window.location.origin}/share/${token}`);
    alert('تم نسخ رابط المشاركة');
  };

  const toggleFav = async (id) => {
    await fetch(apiUrl('/api/files'), { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ id, user_id: user.id }) });
    fetchFiles();
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-white">
      <header className="sticky top-0 z-40 backdrop-blur bg-slate-950/80 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-bold">C</div>
            <span className="font-bold text-lg">CloudBox 2TB</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-300 hidden sm:block">{user.email}</span>
            <button onClick={()=>supabase.auth.signOut()} className="p-2 rounded-xl bg-white/10 hover:bg-white/20"><LogOut className="w-5 h-5"/></button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1 space-y-4">
          <QuotaBar used={used} total={QUOTA} />
          <nav className="bg-slate-900/60 rounded-2xl border border-white/10 p-2">
            {['all','photos','videos','music','documents','favorites','trash'].map(t=>(
              <button key={t} onClick={()=>setTab(t)} className={`w-full text-right px-3 py-2 rounded-xl ${tab===t?'bg-blue-600':'hover:bg-white/10'}`}>{t}</button>
            ))}
          </nav>
        </aside>

        <main className="lg:col-span-3 space-y-6">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-3 w-5 h-5 text-slate-400"/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="بحث بالاسم..." className="w-full pr-10 pl-3 py-2 rounded-xl bg-slate-900 border border-white/10"/>
            </div>
            <button className="px-4 py-2 bg-blue-600 rounded-xl flex items-center gap-2"><FolderPlus className="w-4 h-4"/>مجلد جديد</button>
          </div>

          {errorMsg && <div className="bg-red-900/40 border border-red-700 text-red-200 px-4 py-2 rounded-xl">{errorMsg}</div>}
          {uploading.length > 0 && <div className="bg-slate-900/60 border border-white/10 rounded-xl p-3 text-sm text-slate-300">جاري رفع: {uploading.map(u=>u.name).join(', ')}</div>}
          <UploadZone onUpload={handleUpload} />

          {loading ? <div className="text-center py-20">جاري التحميل...</div> : (
            <FileGrid files={files} onDelete={handleDelete} onDownload={handleDownload} onShare={handleShare} onToggleFavorite={toggleFav} />
          )}
        </main>
      </div>
    </div>
  );
}
