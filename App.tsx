
import React, { useState, useMemo, useCallback } from 'react';
import { generateMockData } from './mockData';
import { SurveyResponse, TrigrammeStats } from './types';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  Zap, 
  Download, 
  ChevronRight, 
  ArrowLeft,
  FileText,
  PieChart as PieChartIcon,
  BarChart3,
  Search,
  Upload,
  Target,
  Calendar,
  Timer,
  Euro,
  CreditCard
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis
} from 'recharts';

// --- Configuration ---
const HOURLY_RATE = 50;
const LICENSE_MONTHLY_COST = 30;
const EXPERIMENT_DURATION_MONTHS = 2; // Décembre et Janvier

// --- Helper Components ---

const StatCard = ({ title, value, icon: Icon, color, subValue }: { title: string, value: string | number, icon: any, color: string, subValue?: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 transition-all hover:shadow-md">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm text-slate-500 font-medium truncate">{title}</p>
      <div className="flex items-baseline gap-2 flex-wrap">
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        {subValue && (
          <p className="text-sm font-semibold text-slate-400 italic">soit {subValue}</p>
        )}
      </div>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [data, setData] = useState<SurveyResponse[]>(generateMockData(50));
  const [selectedTrigramme, setSelectedTrigramme] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // CSV Parsing logic
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const rows = text.split('\n').filter(r => r.trim());
      
      const newData: SurveyResponse[] = rows.slice(1).map((row, idx) => {
        const values = row.split(',');
        return {
          id: `csv-${idx}`,
          timestamp: values[0] || new Date().toISOString(),
          trigramme: values[1] || '???',
          outil: values[2] || 'Autre',
          modeles: (values[3] || '').split(';'),
          modes: (values[4] || '').split(';'),
          tempsGagne: parseFloat(values[5]) || 0,
          qualiteCode: (values[6] || 'Equivalent à aujourd\'hui') as any,
          hauteurUsageIA: (values[7] || 'Peu') as any,
          tokenPremium: parseFloat(values[8]) || 0,
          impactQuotidien: (values[9] || 'n\'a rien changé') as any,
          jugementResultats: (values[10] || 'Acceptable') as any,
          casUsage: (values[11] || '').split(';')
        };
      });
      
      setData(newData);
    };
    reader.readAsText(file);
  };

  // Analytics Calculations
  const globalStats = useMemo(() => {
    const totalTime = data.reduce((acc, curr) => acc + curr.tempsGagne, 0);
    const users = new Set(data.map(d => d.trigramme)).size;
    
    // Calcul du coût total des licences
    const totalLicenseCost = users * LICENSE_MONTHLY_COST * EXPERIMENT_DURATION_MONTHS;

    const startDate = new Date("2025-12-01");
    const endDate = new Date("2026-01-31");

    const outilCounts = data.reduce((acc: any, curr) => {
      acc[curr.outil] = (acc[curr.outil] || 0) + 1;
      return acc;
    }, {});
    
    const chartData = Object.entries(outilCounts).map(([name, value]) => ({ name, value }));
    
    const impactData = data.reduce((acc: any, curr) => {
      acc[curr.impactQuotidien] = (acc[curr.impactQuotidien] || 0) + 1;
      return acc;
    }, {});
    const impactChart = Object.entries(impactData).map(([name, value]) => ({ name, value }));

    // Radar Data for Cas d'usage
    const casUsageCounts: Record<string, number> = {};
    data.forEach(resp => {
      resp.casUsage.forEach(cas => {
        casUsageCounts[cas] = (casUsageCounts[cas] || 0) + 1;
      });
    });
    const radarData = Object.entries(casUsageCounts).map(([subject, A]) => ({
      subject,
      A,
      fullMark: data.length,
    })).sort((a, b) => b.A - a.A).slice(0, 8); // Top 8 for readability

    return { totalTime, users, totalLicenseCost, chartData, impactChart, radarData, startDate, endDate };
  }, [data]);

  const formatEuro = (amount: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(amount);
  };

  const trigrammeList = useMemo(() => {
    const stats: Record<string, TrigrammeStats> = {};
    data.forEach(resp => {
      if (!stats[resp.trigramme]) {
        stats[resp.trigramme] = {
          trigramme: resp.trigramme,
          responsesCount: 0,
          avgTimeSaved: 0,
          avgTokens: 0,
          lastResponse: resp.timestamp
        };
      }
      const s = stats[resp.trigramme];
      s.responsesCount++;
      s.avgTimeSaved += resp.tempsGagne;
      s.avgTokens += resp.tokenPremium;
      if (new Date(resp.timestamp) > new Date(s.lastResponse)) {
        s.lastResponse = resp.timestamp;
      }
    });

    return Object.values(stats).map(s => ({
      ...s,
      avgTimeSaved: parseFloat((s.avgTimeSaved / s.responsesCount).toFixed(1)),
      avgTokens: Math.round(s.avgTokens / s.responsesCount)
    })).filter(s => s.trigramme.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [data, searchTerm]);

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (selectedTrigramme) {
    const userHistory = data.filter(d => d.trigramme === selectedTrigramme);
    const lastSession = userHistory[0];

    return (
      <div className="min-h-screen bg-slate-50 p-4 md:p-8 animate-in fade-in duration-500">
        <button 
          onClick={() => setSelectedTrigramme(null)}
          className="mb-8 flex items-center gap-2 text-slate-600 hover:text-indigo-600 font-medium transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Retour au Dashboard
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <div className="w-20 h-20 bg-indigo-100 rounded-2xl flex items-center justify-center mb-4">
                <span className="text-3xl font-bold text-indigo-600">{selectedTrigramme}</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900 mb-1">Détails de l'utilisateur</h1>
              <p className="text-slate-500 mb-6">{userHistory.length} participation(s)</p>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-slate-500">Temps gagné moyen</span>
                  <span className="font-bold text-emerald-600">+{trigrammeList.find(t => t.trigramme === selectedTrigramme)?.avgTimeSaved}h</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-slate-500">Token Premium moyen</span>
                  <span className="font-bold text-amber-600">{trigrammeList.find(t => t.trigramme === selectedTrigramme)?.avgTokens}%</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-50">
                  <span className="text-slate-500">Outil principal</span>
                  <span className="font-bold text-slate-900">{lastSession.outil}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold mb-4">Dernier Cas d'Usage</h3>
              <div className="flex flex-wrap gap-2">
                {lastSession.casUsage.map(c => (
                  <span key={c} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold mb-6">Évolution du temps gagné</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[...userHistory].reverse()}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="timestamp" tickFormatter={(t) => new Date(t).toLocaleDateString()} />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="tempsGagne" stroke="#6366f1" strokeWidth={3} dot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-900 mb-4">Modèles utilisés</h3>
                <div className="flex flex-wrap gap-2">
                  {lastSession.modeles.map(m => (
                    <div key={m} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-semibold">
                      {m}
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <h3 className="font-bold text-slate-900 mb-4">Jugement Qualité</h3>
                <p className="text-indigo-600 font-bold text-lg">{lastSession.jugementResultats}</p>
                <p className="text-slate-500 text-sm mt-1">Évalué lors du dernier passage</p>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center">
                <h3 className="text-xl font-bold">Historique Complet</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                    <tr>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Outil</th>
                      <th className="px-6 py-4">Gains (h)</th>
                      <th className="px-6 py-4">IA Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {userHistory.map(resp => (
                      <tr key={resp.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 text-sm">{new Date(resp.timestamp).toLocaleDateString()}</td>
                        <td className="px-6 py-4 text-sm font-medium">{resp.outil}</td>
                        <td className="px-6 py-4 text-sm text-emerald-600 font-bold">+{resp.tempsGagne}</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                            resp.impactQuotidien.includes('amélioré') ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {resp.impactQuotidien}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Sidebar / Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <LayoutDashboard className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-none">HighwayToAI</h1>
            <div className="flex items-center gap-2 mt-1.5">
              <Calendar className="w-3.5 h-3.5 text-indigo-500" />
              <p className="text-xs text-slate-500 font-medium tracking-tight">
                Expérimentation du <span className="text-slate-900 font-bold">{globalStats.startDate.toLocaleDateString()}</span> au <span className="text-slate-900 font-bold">{globalStats.endDate.toLocaleDateString()}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 bg-slate-100 px-4 py-2 rounded-xl cursor-pointer hover:bg-slate-200 transition-colors">
            <Upload className="w-4 h-4 text-slate-600" />
            <span className="text-sm font-semibold text-slate-700">Charger CSV</span>
            <input type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Rechercher un trigramme..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 w-full md:w-64"
            />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Réponses" value={data.length} icon={FileText} color="bg-indigo-500" />
          <StatCard title="Utilisateurs" value={globalStats.users} icon={Users} color="bg-blue-500" />
          <StatCard 
            title="Total Temps Gagné" 
            value={`+${globalStats.totalTime.toFixed(1)}h`} 
            subValue={formatEuro(globalStats.totalTime * HOURLY_RATE)}
            icon={Timer} 
            color="bg-emerald-500" 
          />
          <StatCard 
            title="Coût Licences" 
            value={formatEuro(globalStats.totalLicenseCost)} 
            subValue="30€/user/mois"
            icon={CreditCard} 
            color="bg-slate-700" 
          />
        </div>

        {/* Main Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-500" />
                Répartition par outils
              </h3>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={globalStats.chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" width={120} axisLine={false} tickLine={false} className="text-sm font-medium" />
                  <Tooltip cursor={{fill: '#f8fafc'}} />
                  <Bar dataKey="value" fill="#6366f1" radius={[0, 8, 8, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-8">
              <PieChartIcon className="w-5 h-5 text-indigo-500" />
              Impact Quotidien
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={globalStats.impactChart}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                  >
                    {globalStats.impactChart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {globalStats.impactChart.map((entry, index) => (
                <div key={entry.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                  <span className="text-xs font-medium text-slate-600 truncate max-w-[120px]">{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Secondary Charts: Radar and More */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-8">
              <Target className="w-5 h-5 text-indigo-500" />
              Top Cas d'Usage Consolidés
            </h3>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={globalStats.radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 'auto']} tick={false} axisLine={false} />
                  <Radar
                    name="Occurrences"
                    dataKey="A"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.5}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-center text-center">
            <h3 className="text-xl font-bold text-slate-900 mb-2">Analyse Sémantique Rapide</h3>
            <p className="text-slate-500 mb-8 max-w-sm mx-auto">
              Visualisation radar des cas d'usage les plus fréquents. Plus la surface est large vers un point, plus cette compétence IA est sollicitée par l'équipe.
            </p>
            <div className="space-y-4 text-left">
              {globalStats.radarData.slice(0, 3).map((item, i) => (
                <div key={item.subject} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-[10px] flex items-center justify-center font-bold">#{i+1}</span>
                    <span className="text-sm font-semibold text-slate-700">{item.subject}</span>
                  </div>
                  <span className="text-sm font-bold text-indigo-600">{item.A} retours</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* User Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-50">
            <h3 className="text-xl font-bold">Détails par Trigramme</h3>
            <p className="text-slate-500 text-sm mt-1">Cliquez sur une ligne pour voir les détails individuels</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
                <tr>
                  <th className="px-8 py-5">Trigramme</th>
                  <th className="px-8 py-5">Participations</th>
                  <th className="px-8 py-5">Gains Moy. (h)</th>
                  <th className="px-8 py-5">Tokens Moy.</th>
                  <th className="px-8 py-5">Dernière Mise à jour</th>
                  <th className="px-8 py-5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {trigrammeList.map((trigramme) => (
                  <tr 
                    key={trigramme.trigramme} 
                    onClick={() => setSelectedTrigramme(trigramme.trigramme)}
                    className="group hover:bg-slate-50 cursor-pointer transition-all duration-200"
                  >
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold text-sm">
                          {trigramme.trigramme}
                        </div>
                        <span className="font-semibold text-slate-900">{trigramme.trigramme}</span>
                      </div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-bold text-slate-600">
                        {trigramme.responsesCount} fois
                      </span>
                    </td>
                    <td className="px-8 py-5 font-bold text-emerald-600">+{trigramme.avgTimeSaved}h</td>
                    <td className="px-8 py-5 font-medium text-slate-600">{trigramme.avgTokens}%</td>
                    <td className="px-8 py-5 text-sm text-slate-400">
                      {new Date(trigramme.lastResponse).toLocaleDateString()}
                    </td>
                    <td className="px-8 py-5 text-right">
                      <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {trigrammeList.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-slate-400 font-medium">Aucun résultat trouvé pour "{searchTerm}"</p>
            </div>
          )}
        </div>
      </main>

      {/* Floating Action Button for help/info */}
      <button className="fixed bottom-8 right-8 bg-indigo-600 text-white p-4 rounded-2xl shadow-lg hover:bg-indigo-700 transition-all flex items-center gap-2">
        <Download className="w-5 h-5" />
        <span className="font-bold">Exporter Rapport</span>
      </button>
    </div>
  );
}
