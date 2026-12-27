import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ChevronUp,
  Lightbulb,
  Loader2,
  MessageSquare,
} from 'lucide-react';
import { BoardNav } from './BoardNav';
import {
  STATUS_OPTIONS,
  formatDhakaDate,
  getStatusStyle,
} from '../lib/format';
import { fetchDashboard } from '../services/auth';

const STATUS_BAR_COLORS = {
  'Under review': '#71717a',
  Planned: '#d97706',
  'In progress': '#fa5d19',
  Done: '#16a34a',
  Declined: '#a1a1aa',
};

export function DashboardView({
  slug,
  user,
  workspace,
  onNavigate,
  onRequireAuth,
  onSignOut,
}) {
  const [board, setBoard] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isBoardMember = Boolean(user && workspace && workspace.slug === slug);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    fetchDashboard(slug)
      .then((res) => {
        if (cancelled) return;
        setBoard(res.workspace);
        setData(res);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Could not load dashboard.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, user?.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-6 w-6 animate-spin text-[#fa5d19]" />
      </div>
    );
  }

  if (error && !board) {
    return (
      <div className="px-5 py-16 text-center sm:px-6">
        <div
          className="mx-auto inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm"
          style={{
            backgroundColor: 'var(--heat-soft)',
            borderColor: 'var(--heat-border)',
            color: 'var(--heat-500)',
          }}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  const totals = data?.totals || { posts: 0, votes: 0, comments: 0 };
  const statusCounts = data?.status_counts || {};
  const topPosts = data?.top_posts || [];
  const recentPosts = data?.recent_posts || [];

  const kpis = [
    {
      label: 'Total ideas',
      value: totals.posts,
      icon: Lightbulb,
    },
    {
      label: 'Total votes',
      value: totals.votes,
      icon: ChevronUp,
    },
    {
      label: 'Total comments',
      value: totals.comments,
      icon: MessageSquare,
    },
  ];

  return (
    <div className="px-4 py-6 sm:px-6 sm:py-7">
      <BoardNav
        board={board}
        slug={slug}
        activeTab="dashboard"
        user={user}
        isBoardMember={isBoardMember}
        onNavigate={onNavigate}
        onRequireAuth={onRequireAuth}
        onSignOut={onSignOut}
      />

      <div className="mb-5">
        <h2
          className="text-base font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Public Board Summary
        </h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          Overview of ideas, votes, comments, and status progress.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {kpis.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-input)',
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="font-mono-tech text-[11px] uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {label}
              </span>
              <Icon
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--heat-500)' }}
              />
            </div>
            <p
              className="mt-2 text-2xl font-semibold tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {value}
            </p>
          </div>
        ))}
      </div>

      {/* Status Breakdown */}
      <section
        className="mt-5 rounded-xl border p-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-input)',
        }}
      >
        <h3
          className="mb-3 text-xs font-semibold uppercase tracking-wide"
          style={{ color: 'var(--text-primary)' }}
        >
          Status Breakdown
        </h3>

        <div className="space-y-3">
          {STATUS_OPTIONS.map((status) => {
            const count = statusCounts[status] || 0;
            const pct =
              totals.posts > 0 ? Math.round((count / totals.posts) * 100) : 0;
            return (
              <div key={status}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {status}
                  </span>
                  <span
                    className="font-mono-tech tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {count} ({pct}%)
                  </span>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--bg-canvas)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: STATUS_BAR_COLORS[status] || '#fa5d19',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Top Voted & Recent Ideas */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <section
          className="min-w-0 rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-input)',
          }}
        >
          <h3
            className="mb-3 text-xs font-semibold uppercase tracking-wide"
            style={{ color: 'var(--text-primary)' }}
          >
            Top Voted Ideas
          </h3>

          {topPosts.length === 0 ? (
            <p
              className="py-6 text-center text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              No ideas yet.
            </p>
          ) : (
            <div className="space-y-2">
              {topPosts.map((post) => (
                <motion.button
                  key={post.id}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={() =>
                    onNavigate(`/b/${slug}/posts/${encodeURIComponent(post.id)}`)
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors hover:border-[#fa5d19]/50 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-input)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {post.title}
                    </p>
                    <span
                      className="mt-1 inline-block rounded-full border px-2 py-0.5 font-mono-tech text-[10px] uppercase"
                      style={getStatusStyle(post.status)}
                    >
                      {post.status}
                    </span>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums"
                    style={{
                      backgroundColor: 'var(--heat-soft)',
                      color: 'var(--heat-500)',
                    }}
                  >
                    <ChevronUp className="h-3.5 w-3.5" />
                    {post.vote_count}
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </section>

        <section
          className="min-w-0 rounded-xl border p-4"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-input)',
          }}
        >
          <h3
            className="mb-3 text-xs font-semibold uppercase tracking-wide"
            style={{ color: 'var(--text-primary)' }}
          >
            Recent Ideas
          </h3>

          {recentPosts.length === 0 ? (
            <p
              className="py-6 text-center text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              No ideas yet.
            </p>
          ) : (
            <div className="space-y-2">
              {recentPosts.map((post) => (
                <motion.button
                  key={post.id}
                  type="button"
                  whileTap={{ scale: 0.99 }}
                  onClick={() =>
                    onNavigate(`/b/${slug}/posts/${encodeURIComponent(post.id)}`)
                  }
                  className="flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors hover:border-[#fa5d19]/50 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-input)',
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-sm font-medium"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {post.title}
                    </p>
                    <p
                      className="mt-1 font-mono-tech text-[11px]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {formatDhakaDate(post.created_at)}
                    </p>
                  </div>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 text-xs tabular-nums"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    {post.comment_count || 0}
                  </span>
                </motion.button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
