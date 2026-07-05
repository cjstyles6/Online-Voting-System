import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { FileSearch, LayoutGrid, List } from 'lucide-react';
import AuditFilterBar from '@/components/admin/audit-logs/AuditFilterBar';
import AuditLogCard from '@/components/admin/audit-logs/AuditLogCard';
import AuditLogsTable from '@/components/admin/audit-logs/AuditLogsTable';
import AuditStatsCards from '@/components/admin/audit-logs/AuditStatsCards';
import AuditTimeline from '@/components/admin/audit-logs/AuditTimeline';
import AuditDetailsModal from '@/components/admin/modals/audit-logs/AuditDetailsModal';
import { EmptyState, PageHeader, SectionCard, SkeletonLoader, StatusBadge } from '@/components/admin/ui';
import { useAdminAuditLogs } from '@/hooks/queries/useAdminAuditLogs.js';

const allFilter = 'All';

export default function AdminAuditLogsPage() {
  const rootRef = useRef(null);
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState(allFilter);
  const [actorFilter, setActorFilter] = useState(allFilter);
  const [electionFilter, setElectionFilter] = useState(allFilter);
  const [entityFilter, setEntityFilter] = useState(allFilter);
  const [severityFilter, setSeverityFilter] = useState(allFilter);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewMode, setViewMode] = useState('table');
  const [selectedLog, setSelectedLog] = useState(null);
  const filters = {
    action: actionFilter,
    actor: actorFilter,
    dateFrom,
    dateTo,
    election: electionFilter,
    entityType: entityFilter,
    search: query,
    severity: severityFilter,
  };
  const { data, error, isError, isLoading, refetch } = useAdminAuditLogs(filters);
  const logs = data?.logs || [];
  const actors = data?.filters?.actors || [];
  const actions = data?.filters?.actions || [];
  const elections = data?.filters?.elections || [];
  const entityTypes = data?.filters?.entityTypes || [];
  const severities = data?.filters?.severities || [];
  const categories = data?.categories || [];

  useLayoutEffect(() => {
    const context = gsap.context(() => {
      gsap.fromTo(
        '.audit-reveal',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', stagger: 0.06 },
      );
    }, rootRef);

    return () => context.revert();
  }, []);

  const filteredLogs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return logs.filter((log) => {
      const metadataText = JSON.stringify(log.metadata).toLowerCase();
      const matchesQuery =
        !normalizedQuery ||
        log.actorName.toLowerCase().includes(normalizedQuery) ||
        log.actorRole.toLowerCase().includes(normalizedQuery) ||
        log.action.toLowerCase().includes(normalizedQuery) ||
        log.actionRaw.toLowerCase().includes(normalizedQuery) ||
        log.entity.toLowerCase().includes(normalizedQuery) ||
        log.entityType.toLowerCase().includes(normalizedQuery) ||
        log.electionTitle.toLowerCase().includes(normalizedQuery) ||
        metadataText.includes(normalizedQuery);
      const matchesAction = actionFilter === allFilter || log.action === actionFilter;
      const matchesActor = actorFilter === allFilter || log.actorName === actorFilter;
      const matchesSeverity = severityFilter === allFilter || log.severity === severityFilter;
      const matchesEntity = entityFilter === allFilter || log.entityType === entityFilter;
      const matchesElection = electionFilter === allFilter || log.electionTitle === electionFilter;
      const logDate = log.timestamp.slice(0, 10);
      const matchesDateFrom = !dateFrom || logDate >= dateFrom;
      const matchesDateTo = !dateTo || logDate <= dateTo;

      return matchesQuery && matchesAction && matchesActor && matchesSeverity && matchesEntity && matchesElection && matchesDateFrom && matchesDateTo;
    });
  }, [actionFilter, actorFilter, dateFrom, dateTo, electionFilter, entityFilter, logs, query, severityFilter]);

  return (
    <div className="space-y-7" ref={rootRef}>
      <div className="audit-reveal">
        <PageHeader
          eyebrow="Audit Trail"
          title="Audit Logs"
          description="Trace authentication, elections, candidate approvals, user management, voting events, result publishing, and system setting changes."
          meta={<div className="mt-4"><StatusBadge status={`${filteredLogs.length} visible`} showDot={false} /></div>}
        />
      </div>

      <div className="audit-reveal">
        <AuditStatsCards logs={logs} />
      </div>

      <section className="audit-reveal relative overflow-hidden rounded-lg border border-white/70 bg-[#06152d] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:52px_52px] opacity-40" />
        <div className="relative grid gap-6 p-6 sm:p-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-100/70">Traceability workspace</p>
            <h2 className="mt-5 max-w-3xl text-2xl font-black tracking-tight sm:text-3xl">
              Every sensitive election action should be visible, attributable, and reviewable.
            </h2>
            <p className="mt-3 max-w-2xl text-sm font-medium leading-6 text-blue-50/76">
              This audit center reads real Supabase audit rows and joins actor and election context for compliance review.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-white/10 bg-white/10 p-4">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-100/70">Critical</p>
              <p className="mt-3 text-3xl font-black">{logs.filter((log) => log.severity === 'Critical').length}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white p-4 text-[#0b2d63]">
              <p className="text-xs font-black uppercase tracking-[0.14em] text-[#0b2d63]/60">Actors</p>
              <p className="mt-3 text-3xl font-black">{actors.length}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="audit-reveal grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard className="rounded-lg" title="Activity timeline" description="Most recent audit trail events.">
          {isLoading ? <SkeletonLoader variant="list" /> : <AuditTimeline logs={logs} onView={setSelectedLog} />}
        </SectionCard>

        <SectionCard className="rounded-lg" title="Audit categories" description="Event groups currently represented in Supabase audit logs.">
          <div className="grid gap-3 sm:grid-cols-2">
            {(categories.length ? categories : ['Authentication', 'Election actions', 'Candidate approvals', 'User management', 'Voting events', 'Result publishing', 'System settings']).map((category) => (
              <div className="rounded-lg bg-slate-50 p-4" key={category}>
                <p className="text-sm font-black text-slate-950">{category}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">
                  {logs.filter((log) => log.actionType === category).length} event(s)
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard className="audit-reveal rounded-lg" contentClassName="p-0" title="Audit Log Directory" description="Search, filter, and inspect detailed event metadata.">
        <AuditFilterBar
          actionFilter={actionFilter}
          actions={actions}
          actorFilter={actorFilter}
          actors={actors}
          dateFrom={dateFrom}
          dateTo={dateTo}
          electionFilter={electionFilter}
          elections={elections}
          entityFilter={entityFilter}
          entityTypes={entityTypes}
          query={query}
          setActionFilter={setActionFilter}
          setActorFilter={setActorFilter}
          setDateFrom={setDateFrom}
          setDateTo={setDateTo}
          setElectionFilter={setElectionFilter}
          setEntityFilter={setEntityFilter}
          setQuery={setQuery}
          setSeverityFilter={setSeverityFilter}
          severityFilter={severityFilter}
          severities={severities}
        />

        <div className="flex justify-end border-b border-slate-100/80 px-4 py-3 sm:px-5">
          <div className="flex rounded-lg border border-slate-200/80 bg-white p-1 shadow-sm">
            {[
              { label: 'Table', value: 'table', icon: List },
              { label: 'Grid', value: 'grid', icon: LayoutGrid },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  className={`flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-black transition ${
                    viewMode === item.value
                      ? 'bg-[#0b2d63] text-white shadow-md shadow-blue-950/10'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-[#0b2d63]'
                  }`}
                  key={item.value}
                  onClick={() => setViewMode(item.value)}
                  type="button"
                >
                  <Icon size={15} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="p-5"><SkeletonLoader variant="table" /></div>
        ) : isError ? (
          <div className="p-6">
            <EmptyState
              icon={FileSearch}
              title="Could not load audit logs"
              description={error?.message || 'Supabase returned an error while loading audit logs.'}
              action={<button className="rounded-lg bg-[#0b2d63] px-4 py-2 text-sm font-black text-white" onClick={() => refetch()} type="button">Retry</button>}
            />
          </div>
        ) : viewMode === 'table' ? (
          <AuditLogsTable logs={filteredLogs} onView={setSelectedLog} />
        ) : (
          <motion.div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3" layout>
            {filteredLogs.map((log) => <AuditLogCard key={log.id} log={log} onView={setSelectedLog} />)}
            {!filteredLogs.length ? <AuditLogsTable logs={filteredLogs} /> : null}
          </motion.div>
        )}
      </SectionCard>

      <AuditDetailsModal log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  );
}
