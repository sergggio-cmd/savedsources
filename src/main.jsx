import './shell/gmsShim.js';
import React from 'react';
import { createRoot } from 'react-dom/client';
import '@newscorp-djcs/index-ds-core/themes/GLOBAL.css';
import '@newscorp-djcs/index-ds-core/themes/DJP_00-Base.css';
import '@newscorp-djcs/index-ds-core/index.css';
import '@newscorp-djcs/index-ds-grid/index.css';
import '@newscorp-djcs/index-comp-djplus-container/index.css';
import '@newscorp-djcs/index-article/index.css';
import '@newscorp-djcs/index-shared-business/index.css';
import { AppGlobalSettingsProvider } from '@newscorp-djcs/index-comp-djplus-container/contexts/appGlobalSettingsContext';
import { TenantSettingsProvider } from '@newscorp-djcs/index-comp-djplus-container/contexts/tenantSettingsContext';
import App from './App.jsx';
import './shell/shell.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppGlobalSettingsProvider>
      <TenantSettingsProvider>
        <App />
      </TenantSettingsProvider>
    </AppGlobalSettingsProvider>
  </React.StrictMode>,
);
