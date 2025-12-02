import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Auth } from './pages/Auth';
import { Onboarding } from './pages/Onboarding';
import { TextTranslator } from './pages/TextTranslator';
import { CallSimulator } from './pages/CallSimulator';
import { OverlayDemo } from './pages/OverlayDemo';
import { Settings } from './pages/Settings';
import { AppRoute } from './types';

function App() {
  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path={AppRoute.AUTH} element={<Auth />} />
          <Route path={AppRoute.ONBOARDING} element={<Onboarding />} />
          
          <Route path={AppRoute.TEXT_TRANSLATE} element={<TextTranslator />} />
          <Route path={AppRoute.CALL_TRANSLATE} element={<CallSimulator />} />
          <Route path={AppRoute.OVERLAY_DEMO} element={<OverlayDemo />} />
          <Route path={AppRoute.SETTINGS} element={<Settings />} />
          
          <Route path="/" element={<Navigate to={AppRoute.TEXT_TRANSLATE} replace />} />
          <Route path="*" element={<Navigate to={AppRoute.TEXT_TRANSLATE} replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}

export default App;
