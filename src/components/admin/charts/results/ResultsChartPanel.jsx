import {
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

const colors = ['#0b2d63', '#38bdf8', '#94a3b8', '#10b981', '#f59e0b'];

function ChartShell({ title, description, children }) {
  return (
    <div className="rounded-lg border border-white/70 bg-white/78 p-5 shadow-sm shadow-slate-200/70 backdrop-blur-2xl">
      <div className="mb-5">
        <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/70">{title}</p>
        <p className="mt-1 text-sm font-semibold text-slate-500">{description}</p>
      </div>
      <div className="h-72">{children}</div>
    </div>
  );
}

export function VoteDistributionChart({ position }) {
  return (
    <ChartShell title="Vote distribution" description={position?.title || 'Candidate vote spread'}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={position?.candidates || []} layout="vertical" margin={{ left: 24, right: 20 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal vertical={false} />
          <XAxis type="number" hide />
          <YAxis dataKey="name" type="category" width={120} axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: 700 }} />
          <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ border: 'none', borderRadius: 8, boxShadow: '0 18px 50px rgba(15,23,42,0.12)' }} />
          <Bar dataKey="votes" barSize={22} radius={[0, 5, 5, 0]}>
            {(position?.candidates || []).map((entry, index) => (
              <Cell fill={colors[index % colors.length]} key={entry.id} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function TurnoutPieChart({ data }) {
  return (
    <ChartShell title="Turnout pie" description="Voted versus eligible voters">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={3}>
            {data.map((entry, index) => <Cell fill={colors[index % colors.length]} key={entry.name} />)}
          </Pie>
          <Tooltip contentStyle={{ border: 'none', borderRadius: 8, boxShadow: '0 18px 50px rgba(15,23,42,0.12)' }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function DepartmentParticipationChart({ data }) {
  return (
    <ChartShell title="Department participation" description="Turnout rate by department">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ left: 0, right: 10 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
          <Tooltip contentStyle={{ border: 'none', borderRadius: 8, boxShadow: '0 18px 50px rgba(15,23,42,0.12)' }} />
          <Bar dataKey="turnout" fill="#0b2d63" radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function PositionComparisonChart({ data }) {
  return (
    <ChartShell title="Position comparison" description="Votes counted by position">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 30, right: 10 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 3" horizontal vertical={false} />
          <XAxis type="number" hide />
          <YAxis dataKey="position" type="category" width={120} axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 12, fontWeight: 700 }} />
          <Tooltip contentStyle={{ border: 'none', borderRadius: 8, boxShadow: '0 18px 50px rgba(15,23,42,0.12)' }} />
          <Bar dataKey="votes" fill="#38bdf8" radius={[0, 5, 5, 0]} barSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}
