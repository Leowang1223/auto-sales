'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { QueueStats } from '@/lib/types';

export default function DashboardPage() {
  const [stats, setStats] = useState<{
    prospects: number;
    campaigns: number;
    conversations: number;
    queue?: QueueStats;
  }>({
    prospects: 0,
    campaigns: 0,
    conversations: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [prospects, campaigns, conversations, queue] = await Promise.all([
        api.getProspects({ limit: 1 }),
        api.getCampaigns(),
        api.getConversations(),
        api.getQueueStats().catch(() => null),
      ]);

      setStats({
        prospects: prospects.total || 0,
        campaigns: campaigns.length || 0,
        conversations: conversations.length || 0,
        queue: queue || undefined,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                <StatCard
                  title="Total Prospects"
                  value={stats.prospects}
                  color="blue"
                  href="/prospects"
                />
                <StatCard
                  title="Active Campaigns"
                  value={stats.campaigns}
                  color="green"
                  href="/campaigns"
                />
                <StatCard
                  title="Conversations"
                  value={stats.conversations}
                  color="purple"
                  href="/conversations"
                />
                <StatCard
                  title="Queue Jobs"
                  value={stats.queue ? stats.queue.waiting + stats.queue.active : 0}
                  color="orange"
                />
              </div>

              {stats.queue && (
                <div className="bg-white shadow rounded-lg p-6 mb-8">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Queue Status</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <QueueStatItem label="Waiting" value={stats.queue.waiting} color="text-yellow-600" />
                    <QueueStatItem label="Active" value={stats.queue.active} color="text-blue-600" />
                    <QueueStatItem label="Completed" value={stats.queue.completed} color="text-green-600" />
                    <QueueStatItem label="Failed" value={stats.queue.failed} color="text-red-600" />
                  </div>
                </div>
              )}

              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <ActionButton href="/prospects" label="Add Prospect" color="blue" />
                  <ActionButton href="/campaigns" label="Create Campaign" color="green" />
                  <ActionButton href="/agents" label="Test Agent" color="purple" />
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  color,
  href,
}: {
  title: string;
  value: number;
  color: string;
  href?: string;
}) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    purple: 'bg-purple-500',
    orange: 'bg-orange-500',
  };

  const content = (
    <div className="bg-white overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className={`flex-shrink-0 ${colorClasses[color as keyof typeof colorClasses]} rounded-md p-3`}>
            <div className="h-6 w-6 text-white font-bold">{value}</div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
              <dd className="text-3xl font-semibold text-gray-900">{value}</dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );

  return href ? <a href={href}>{content}</a> : content;
}

function QueueStatItem({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-gray-500">{label}</div>
    </div>
  );
}

function ActionButton({ href, label, color }: { href: string; label: string; color: string }) {
  const colorClasses = {
    blue: 'bg-blue-600 hover:bg-blue-700',
    green: 'bg-green-600 hover:bg-green-700',
    purple: 'bg-purple-600 hover:bg-purple-700',
  };

  return (
    <a
      href={href}
      className={`block text-center px-4 py-3 rounded-lg text-white font-medium ${
        colorClasses[color as keyof typeof colorClasses]
      } transition`}
    >
      {label}
    </a>
  );
}
