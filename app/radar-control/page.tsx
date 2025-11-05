
'use client';

import { useState } from 'react';
import Header from '../../components/Header';
import RadarLimitControl from './RadarLimitControl';
import RadarAlertSettings from './RadarAlertSettings';

export default function RadarControlPage() {
  const [activeTab, setActiveTab] = useState('control');

  const tabs = [
    {
      id: 'control',
      name: 'Controle de Limites',
      icon: 'ri-shield-check-line',
      description: 'Monitore limites e vencimentos dos RADARs'
    },
    {
      id: 'settings',
      name: 'Configurações de Alertas',
      icon: 'ri-notification-3-line',
      description: 'Configure quando e como receber alertas'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Controle RADAR
          </h1>
          <p className="text-gray-600">
            Monitore limites de importação e gerencie alertas de vencimento do RADAR da sua empresa
          </p>
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <i className={`${tab.icon} mr-2 text-lg`}></i>
                  <div className="text-left">
                    <div>{tab.name}</div>
                    <div className="text-xs text-gray-400 font-normal">
                      {tab.description}
                    </div>
                  </div>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div>
          {activeTab === 'control' && <RadarLimitControl />}
          {activeTab === 'settings' && <RadarAlertSettings />}
        </div>
      </div>
    </div>
  );
}
