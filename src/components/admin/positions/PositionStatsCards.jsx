import { CheckCircle2, ListOrdered, ToggleLeft, Users } from 'lucide-react';
import { DashboardCard } from '@/components/admin/ui';
import { CardTransition } from '@/components/admin/transitions';

export default function PositionStatsCards({ positions = [] }) {
  const activeCount = positions.filter((position) => position.isActive).length;
  const totalSeats = positions.reduce((total, position) => total + Number(position.seats || 0), 0);
  const candidateCount = positions.reduce((total, position) => total + Number(position.candidateCount || 0), 0);
  const voteCount = positions.reduce((total, position) => total + Number(position.voteCount || 0), 0);

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <CardTransition delay={0.02}>
        <DashboardCard title="Total Positions" value={positions.length} icon={ListOrdered} description="configured offices" />
      </CardTransition>
      <CardTransition delay={0.05}>
        <DashboardCard title="Active Positions" value={activeCount} icon={CheckCircle2} trend="up" trendValue="Open" description="visible on ballot" />
      </CardTransition>
      <CardTransition delay={0.08}>
        <DashboardCard title="Seats Available" value={totalSeats} icon={ToggleLeft} description="winner slots" />
      </CardTransition>
      <CardTransition delay={0.11}>
        <DashboardCard title="Candidate Count" value={candidateCount} icon={Users} trend="neutral" trendValue={`${voteCount} votes`} description="real Supabase total" />
      </CardTransition>
    </div>
  );
}
