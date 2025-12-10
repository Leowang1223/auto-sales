'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { api } from '@/lib/api';
import { TestAgentDto, TestAgentResponse } from '@/lib/types';

export default function AgentsPage() {
  const [selectedAgent, setSelectedAgent] = useState<string>('router');
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResponse, setLastResponse] = useState<TestAgentResponse | null>(null);

  const agents = [
    { id: 'router', name: 'Router Agent', desc: 'Routes inquiries to appropriate agent' },
    { id: 'negotiator', name: 'Negotiator Agent', desc: 'Handles pricing and MOQ negotiations' },
    { id: 'contract', name: 'Contract Agent', desc: 'Manages contracts and purchase orders' },
    { id: 'followup', name: 'Follow-up Agent', desc: 'Handles post-sale follow-ups' },
    { id: 'copywriter', name: 'Copywriter Agent', desc: 'Generates marketing email templates' },
  ];

  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessage = { role: 'user' as const, content: input };
    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const testData: TestAgentDto = {
        agentType: selectedAgent as any,
        messages: updatedMessages,
        context: {
          conversationStage: 'intro',
          companyRules: {
            minPrice: 9.8,
            moq: 200,
            paymentTerms: '30% deposit, 70% before shipment',
            leadTime: '45-60 days',
          },
        },
      };

      const response = await api.testAgent(testData);
      setLastResponse(response);
      setMessages([
        ...updatedMessages,
        { role: 'assistant', content: response.reply },
      ]);
    } catch (error) {
      console.error('Failed to test agent:', error);
      alert('Failed to get response from agent');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setMessages([]);
    setLastResponse(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Agent Testing</h1>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Agent Selection */}
            <div className="lg:col-span-1">
              <div className="bg-white shadow rounded-lg p-4">
                <h2 className="font-semibold text-gray-900 mb-4">Select Agent</h2>
                <div className="space-y-2">
                  {agents.map((agent) => (
                    <button
                      key={agent.id}
                      onClick={() => {
                        setSelectedAgent(agent.id);
                        handleReset();
                      }}
                      className={`w-full text-left p-3 rounded-lg transition ${
                        selectedAgent === agent.id
                          ? 'bg-blue-100 border-2 border-blue-500'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="font-medium text-sm text-gray-900">{agent.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{agent.desc}</div>
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleReset}
                  className="w-full mt-4 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                >
                  Reset Conversation
                </button>
              </div>

              {lastResponse && (
                <div className="bg-white shadow rounded-lg p-4 mt-4">
                  <h3 className="font-semibold text-gray-900 mb-2">Metadata</h3>
                  <div className="text-xs space-y-1">
                    <div>
                      <span className="text-gray-500">Execution Time:</span>{' '}
                      <span className="font-mono">{lastResponse.executionTimeMs}ms</span>
                    </div>
                    {lastResponse.suggestedActions && (
                      <div className="mt-2">
                        <span className="text-gray-500">Suggested Actions:</span>
                        <ul className="list-disc list-inside mt-1 text-gray-700">
                          {lastResponse.suggestedActions.map((action, i) => (
                            <li key={i}>{action}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Chat Interface */}
            <div className="lg:col-span-3">
              <div className="bg-white shadow rounded-lg overflow-hidden flex flex-col h-[600px]">
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Testing: {agents.find((a) => a.id === selectedAgent)?.name}
                  </h2>
                  <p className="text-sm text-gray-500">
                    Send test messages to see how the agent responds
                  </p>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  {messages.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-gray-500">Start a conversation to test the agent</p>
                      <div className="mt-4 text-sm text-gray-400">
                        <p>Example prompts:</p>
                        <ul className="mt-2 space-y-1">
                          <li>&quot;I need 100 units of your product&quot;</li>
                          <li>&quot;What&apos;s your best price for 500 pieces?&quot;</li>
                          <li>&quot;Can you send me a contract?&quot;</li>
                          <li>&quot;When will my order ship?&quot;</li>
                        </ul>
                      </div>
                    </div>
                  ) : (
                    messages.map((msg, i) => (
                      <TestMessageBubble key={i} message={msg} />
                    ))
                  )}
                  {loading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 rounded-lg px-4 py-2">
                        <div className="flex items-center space-x-2">
                          <div className="animate-bounce w-2 h-2 bg-gray-500 rounded-full"></div>
                          <div className="animate-bounce w-2 h-2 bg-gray-500 rounded-full delay-100"></div>
                          <div className="animate-bounce w-2 h-2 bg-gray-500 rounded-full delay-200"></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input */}
                <div className="border-t p-4">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSend();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Type your test message..."
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      disabled={loading}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="submit"
                      disabled={loading || !input.trim()}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      {loading ? 'Sending...' : 'Send'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TestMessageBubble({
  message,
}: {
  message: { role: 'user' | 'assistant'; content: string };
}) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[70%] rounded-lg px-4 py-2 ${
          isUser ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-900'
        }`}
      >
        <div className="text-xs font-semibold mb-1 opacity-75">
          {isUser ? 'You' : 'AI Agent'}
        </div>
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
