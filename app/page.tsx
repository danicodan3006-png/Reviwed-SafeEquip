import { Users, Calendar, TrendingUp, FileText, CheckCircle, Clock, AlertCircle, Briefcase } from 'lucide-react';
import { stats, sessions } from '@/lib/mockData';

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Bienvenue sur SafeEquip</h1>
        <div className="text-sm text-slate-500 bg-white px-3 py-1 rounded-full border border-slate-200">
          Dernière mise à jour: {new Date().toLocaleDateString('fr-FR')}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* KPI 1 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-slate-500 font-medium text-sm">Sessions ce mois</h3>
            <div className="bg-indigo-50 p-2 rounded-lg">
              <Calendar className="w-5 h-5 text-indigo-600" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-bold text-slate-900">{stats.sessionsMonth}</span>
            <span className="text-green-600 text-sm font-medium ml-2">+2 vs mois dernier</span>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-slate-500 font-medium text-sm">Total Formés</h3>
            <div className="bg-blue-50 p-2 rounded-lg">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-bold text-slate-900">{stats.totalTrained}</span>
            <span className="text-green-600 text-sm font-medium ml-2">+12% cette année</span>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-slate-500 font-medium text-sm">Taux de réussite</h3>
            <div className="bg-emerald-50 p-2 rounded-lg">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <div>
            <span className="text-3xl font-bold text-slate-900">{stats.successRate}%</span>
            <span className="text-emerald-600 text-sm font-medium ml-2">Excellent</span>
          </div>
        </div>
      </div>

      {/* Recent Sessions List */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-slate-400" />
            Sessions Récentes
          </h2>
          <button className="text-sm text-indigo-600 font-medium hover:text-indigo-800">Voir tout</button>
        </div>
        <div>
          {sessions.map((session) => (
            <div key={session.id} className="p-4 sm:px-6 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 
                  ${session.type === 'Sécurité' ? 'bg-red-50 text-red-600' :
                    session.type === 'Technique' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-600'}`}>
                  {session.type === 'Sécurité' ? <AlertCircle size={20} /> : <Briefcase size={20} />}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{session.title}</h3>
                  <div className="text-sm text-slate-500 flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1"><Users size={14} /> {session.participants} participants</span>
                    <span className="flex items-center gap-1"><Calendar size={14} /> {new Date(session.date).toLocaleDateString('fr-FR')}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 ml-14 sm:ml-0">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border
                  ${session.status === 'Terminé' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                    session.status === 'En cours' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-slate-50 text-slate-700 border-slate-200'}`}>
                  {session.status === 'Terminé' && <CheckCircle size={12} />}
                  {session.status === 'Planifié' && <Clock size={12} />}
                  {session.status === 'En cours' && <Users size={12} />}
                  {session.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
