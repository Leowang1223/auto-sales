'use client';

import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { Conversation, Message } from '@/lib/types';

export default function ConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const data = await api.getConversations();
      setConversations(data);
      if (data.length > 0 && !selectedConv) {
        loadConversation(data[0].id);
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadConversation = async (id: string) => {
    try {
      const data = await api.getConversation(id);
      setSelectedConv(data);
    } catch (error) {
      console.error('Failed to load conversation:', error);
    }
  };

  const handleToggleTakeover = async () => {
    if (!selectedConv) return;
    try {
      const updated = await api.toggleHumanTakeover(selectedConv.id);
      setSelectedConv(updated);
      loadConversations();
    } catch (error) {
      console.error('Failed to toggle takeover:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Conversations</h1>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <p className="text-gray-500">No conversations yet. Start a campaign to begin!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Conversation List */}
              <div className="lg:col-span-1">
                <div className="bg-white shadow rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-3 border-b">
                    <h2 className="font-semibold text-gray-900">Inbox</h2>
                  </div>
                  <div className="divide-y max-h-[600px] overflow-y-auto">
                    {conversations.map((conv) => (
                      <button
                        key={conv.id}
                        onClick={() => loadConversation(conv.id)}
                        className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition ${
                          selectedConv?.id === conv.id ? 'bg-blue-50' : ''
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {conv.prospect?.contactName}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                              {conv.prospect?.companyName}
                            </p>
                          </div>
                          <span className="ml-2 px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                            {conv.stage}
                          </span>
                        </div>
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                          <span className={`w-2 h-2 rounded-full mr-2 ${
                            conv.channel === 'email' ? 'bg-blue-500' : 'bg-green-500'
                          }`}></span>
                          {conv.channel}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Conversation Detail */}
              <div className="lg:col-span-2">
                {selectedConv ? (
                  <ConversationDetail
                    conversation={selectedConv}
                    onToggleTakeover={handleToggleTakeover}
                    onUpdate={() => loadConversation(selectedConv.id)}
                  />
                ) : (
                  <div className="bg-white shadow rounded-lg p-12 text-center">
                    <p className="text-gray-500">Select a conversation to view details</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConversationDetail({
  conversation,
  onToggleTakeover,
  onUpdate,
}: {
  conversation: Conversation;
  onToggleTakeover: () => void;
  onUpdate: () => void;
}) {
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setSending(true);
    try {
      await api.sendMessage(conversation.id, {
        content: message,
        sendVia: conversation.channel,
      });
      setMessage('');
      onUpdate();
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const messages = conversation.messages || [];
  const prospect = conversation.prospect;

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden flex flex-col h-[600px]">
      {/* Header */}
      <div className="bg-gray-50 px-6 py-4 border-b">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{prospect?.contactName}</h2>
            <p className="text-sm text-gray-500">{prospect?.companyName}</p>
            <p className="text-xs text-gray-400 mt-1">{prospect?.email}</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              {conversation.stage}
            </span>
            <button
              onClick={onToggleTakeover}
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                conversation.isHumanTakeover
                  ? 'bg-orange-100 text-orange-800'
                  : 'bg-green-100 text-green-800'
              }`}
            >
              {conversation.isHumanTakeover ? 'Manual Mode' : 'AI Auto-Reply'}
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <p className="text-center text-gray-500">No messages yet</p>
        ) : (
          messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} />
          ))
        )}
      </div>

      {/* Message Input */}
      <div className="border-t p-4">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            placeholder="Type your message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={sending}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={sending || !message.trim()}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isFromProspect = message.from === 'prospect';
  const isFromAI = message.from === 'ai';

  return (
    <div className={`flex ${isFromProspect ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[70%] rounded-lg px-4 py-2 ${
          isFromProspect
            ? 'bg-gray-100 text-gray-900'
            : isFromAI
            ? 'bg-blue-100 text-gray-900'
            : 'bg-blue-600 text-white'
        }`}
      >
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-semibold">
            {isFromProspect ? 'Prospect' : isFromAI ? 'AI Agent' : 'You'}
          </span>
          <span className="text-xs opacity-75">
            {new Date(message.createdAt).toLocaleTimeString()}
          </span>
        </div>
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
