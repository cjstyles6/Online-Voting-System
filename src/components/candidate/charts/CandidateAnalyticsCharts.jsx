import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const chartColors = ['#0b2d63', '#0ea5e9', '#10b981', '#f59e0b', '#6366f1'];

function ChartPanel({ children, eyebrow, title, className = '' }) {
  return (
    <article className={`candidate-reveal rounded-lg border border-white/80 bg-white/88 p-5 shadow-[0_20px_70px_rgba(15,23,42,0.08)] backdrop-blur-xl ${className}`}>
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#0b2d63]/55">{eyebrow}</p>
      <h2 className="mt-2 text-xl font-black text-slate-950">{title}</h2>
      <div className="mt-5 h-72">{children}</div>
    </article>
  );
}

export function CandidateAnalyticsCharts({ data }) {
  return (
    <section className="grid gap-6 xl:grid-cols-2">
      <ChartPanel className="xl:col-span-2" eyebrow="Published votes" title="Vote accumulation timeline">
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={data.voteTrend}>
            <defs>
              <linearGradient id="voteTrend" x1="0" x2="0" y1="0" y2="1">
                <stop offset="5%" stopColor="#0b2d63" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#0b2d63" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis axisLine={false} dataKey="label" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} />
            <YAxis axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} />
            <Tooltip contentStyle={{ border: '0', borderRadius: 8, boxShadow: '0 16px 40px rgba(15,23,42,0.12)' }} />
            <Area dataKey="votes" fill="url(#voteTrend)" stroke="#0b2d63" strokeWidth={3} type="monotone" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel eyebrow="Profile completeness" title="Profile and manifesto signals">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={data.engagement}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
            <XAxis axisLine={false} dataKey="day" tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} />
            <YAxis axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} />
            <Tooltip contentStyle={{ border: '0', borderRadius: 8, boxShadow: '0 16px 40px rgba(15,23,42,0.12)' }} />
            <Bar dataKey="views" fill="#0b2d63" radius={[6, 6, 0, 0]} />
            <Bar dataKey="manifestoReads" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel eyebrow="Published ranking" title="Position ranking board">
        <ResponsiveContainer height="100%" width="100%">
          <BarChart data={data.ranking} layout="vertical" margin={{ left: 18 }}>
            <CartesianGrid horizontal={false} stroke="#e2e8f0" strokeDasharray="3 3" />
            <XAxis axisLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickLine={false} type="number" />
            <YAxis axisLine={false} dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} tickLine={false} type="category" width={110} />
            <Tooltip contentStyle={{ border: '0', borderRadius: 8, boxShadow: '0 16px 40px rgba(15,23,42,0.12)' }} />
            <Bar dataKey="score" radius={[0, 6, 6, 0]}>
              {data.ranking.map((entry, index) => (
                <Cell fill={entry.name === 'Maya Johnson' ? '#0b2d63' : chartColors[(index + 1) % chartColors.length]} key={entry.name} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel eyebrow="Department interest" title="Interest by level">
        <ResponsiveContainer height="100%" width="100%">
          <PieChart>
            <Pie cx="50%" cy="50%" data={data.departmentInterest} dataKey="value" innerRadius={64} outerRadius={92} paddingAngle={4}>
              {data.departmentInterest.map((entry, index) => (
                <Cell fill={chartColors[index % chartColors.length]} key={entry.name} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ border: '0', borderRadius: 8, boxShadow: '0 16px 40px rgba(15,23,42,0.12)' }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartPanel>

      <ChartPanel eyebrow="Election participation" title="Voting progress">
        <ResponsiveContainer height="100%" width="100%">
          <PieChart>
            <Pie cx="50%" cy="50%" data={data.participation} dataKey="value" innerRadius={68} outerRadius={100}>
              {data.participation.map((entry, index) => (
                <Cell fill={index === 0 ? '#e2e8f0' : '#0b2d63'} key={entry.name} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ border: '0', borderRadius: 8, boxShadow: '0 16px 40px rgba(15,23,42,0.12)' }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartPanel>
    </section>
  );
}
