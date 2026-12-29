'use client';

import React, { useState } from 'react';
import { AppShell, AppView } from '@/components/layout/AppShell';
import { DashboardView } from '@/components/views/DashboardView';
import { ModuleView } from '@/components/views/ModuleView';
import { GlossaryView } from '@/components/views/GlossaryView';

export default function HomePage() {
  const [view, setView] = useState<AppView>({ type: 'dashboard' });

  return (
    <AppShell view={view} onNavigate={setView}>
      {view.type === 'dashboard' && <DashboardView onNavigate={setView} />}

      {view.type === 'module' && (
        <ModuleView
          moduleId={view.moduleId}
          onNavigateModule={(id) => setView({ type: 'module', moduleId: id })}
          onGoDashboard={() => setView({ type: 'dashboard' })}
        />
      )}

      {view.type === 'glossary' && (
        <GlossaryView onGoToModule={(id) => setView({ type: 'module', moduleId: id })} />
      )}
    </AppShell>
  );
}
