import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { apiUrl } from '../lib/api';

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);

  useEffect(()=>{
    fetch(apiUrl('/api/admin/users')).then(r=>r.json()).then(setUsers);
  }, []);

  const format = (b)=>{ if(!b) return '0'; const gb = b/1024**3; return `${gb.toFixed(2)} GB`; };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-white p-8">
      <h1 className="text-2xl font-bold mb-6">لوحة إدارة المسؤول</h1>
      <div className="bg-slate-900 rounded-2xl border border-white/10 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-800 text-slate-300">
            <tr><th className="text-right p-3">البريد</th><th className="text-right p-3">المساحة المستخدمة</th><th className="text-right p-3">الحالة</th></tr>
          </thead>
          <tbody>
            {users.map(u=>(
              <tr key={u.id} className="border-t border-white/5">
                <td className="p-3">{u.email}</td>
                <td className="p-3">{format(u.used)}</td>
                <td className="p-3">{u.banned ? 'متوقف' : 'نشط'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
