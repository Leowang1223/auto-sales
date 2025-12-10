'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { Campaign, Prospect, CreateCampaignDto } from '@/lib/types';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadCampaigns();
  }, []);

  const loadCampaigns = async () => {
    try {
      const data = await api.getCampaigns();
      setCampaigns(data);
    } catch (error) {
      console.error('Failed to load campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStart = async (id: string) => {
    if (!confirm('Start this campaign? Emails will be queued for sending.')) return;
    try {
      const result = await api.startCampaign(id);
      alert(`Campaign started! ${result.message}`);
      loadCampaigns();
    } catch (error) {
      console.error('Failed to start campaign:', error);
      alert('Failed to start campaign');
    }
  };

  const handlePause = async (id: string) => {
    try {
      await api.pauseCampaign(id);
      loadCampaigns();
    } catch (error) {
      console.error('Failed to pause campaign:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
            <button
              onClick={() => setShowForm(!showForm)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              {showForm ? 'Cancel' : 'Create Campaign'}
            </button>
          </div>

          {showForm && (
            <CampaignForm
              onSuccess={() => {
                setShowForm(false);
                loadCampaigns();
              }}
            />
          )}

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-gray-500">No campaigns found. Create your first campaign!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {campaigns.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onStart={handleStart}
                  onPause={handlePause}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function CampaignCard({
  campaign,
  onStart,
  onPause,
}: {
  campaign: Campaign;
  onStart: (id: string) => void;
  onPause: (id: string) => void;
}) {
  const statusColors = {
    draft: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
  };

  const prospectCount = campaign.campaignProspects?.length || 0;
  const sentCount = campaign.campaignProspects?.filter((cp) => cp.status === 'sent').length || 0;
  const repliedCount = campaign.campaignProspects?.filter((cp) => cp.status === 'replied').length || 0;

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
          <p className="text-sm text-gray-500">
            Created: {new Date(campaign.createdAt).toLocaleDateString()}
          </p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold ${
            statusColors[campaign.status]
          }`}
        >
          {campaign.status.toUpperCase()}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        <div>
          <div className="text-2xl font-bold text-gray-900">{prospectCount}</div>
          <div className="text-sm text-gray-500">Total Prospects</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-green-600">{sentCount}</div>
          <div className="text-sm text-gray-500">Sent</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-blue-600">{repliedCount}</div>
          <div className="text-sm text-gray-500">Replied</div>
        </div>
      </div>

      <div className="flex gap-2">
        {campaign.status === 'draft' && (
          <button
            onClick={() => onStart(campaign.id)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Start Campaign
          </button>
        )}
        {campaign.status === 'active' && (
          <button
            onClick={() => onPause(campaign.id)}
            className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
          >
            Pause Campaign
          </button>
        )}
        {campaign.status === 'paused' && (
          <button
            onClick={() => onStart(campaign.id)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Resume Campaign
          </button>
        )}
      </div>
    </div>
  );
}

function CampaignForm({ onSuccess }: { onSuccess: () => void }) {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    template: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadProspects();
  }, []);

  const loadProspects = async () => {
    try {
      const data = await api.getProspects({ limit: 100 });
      setProspects(data.data || []);
    } catch (error) {
      console.error('Failed to load prospects:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      alert('Please select at least one prospect');
      return;
    }

    setSubmitting(true);
    try {
      const campaignData: CreateCampaignDto = {
        name: formData.name,
        prospectIds: selectedIds,
        productInfo: {
          subject: formData.subject,
          emailTemplate: formData.template,
        },
      };
      await api.createCampaign(campaignData);
      onSuccess();
    } catch (error) {
      console.error('Failed to create campaign:', error);
      alert('Failed to create campaign');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleProspect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Campaign</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Campaign Name *"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="text"
          placeholder="Email Subject *"
          required
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
        <textarea
          placeholder="Email Template * (Use {{prospectName}} and {{companyName}} as variables)"
          required
          rows={6}
          value={formData.template}
          onChange={(e) => setFormData({ ...formData, template: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Prospects ({selectedIds.length} selected)
          </label>
          <div className="border border-gray-300 rounded-lg max-h-60 overflow-y-auto p-4">
            {prospects.map((prospect) => (
              <label key={prospect.id} className="flex items-center py-2 hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(prospect.id)}
                  onChange={() => toggleProspect(prospect.id)}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium">{prospect.contactName}</div>
                  <div className="text-sm text-gray-500">
                    {prospect.companyName} - {prospect.email}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
        >
          {submitting ? 'Creating...' : 'Create Campaign'}
        </button>
      </form>
    </div>
  );
}
