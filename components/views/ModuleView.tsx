'use client';

import React, { Suspense, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { getModuleById } from '@/data/curriculum';
import { LessonTemplate } from '@/components/layout/LessonTemplate';

const Module1Lab = dynamic(() => import('@/components/labs2d/Module1Lab').then((m) => m.Module1Lab));
const Module2Lab = dynamic(() => import('@/components/labs2d/Module2Lab').then((m) => m.Module2Lab));
const Module3Lab = dynamic(() => import('@/components/labs2d/Module3Lab').then((m) => m.Module3Lab));
const Module4Lab = dynamic(() => import('@/components/labs2d/Module4Lab').then((m) => m.Module4Lab));
const Module5Lab = dynamic(() => import('@/components/labs2d/Module5Lab').then((m) => m.Module5Lab));
const Module6Lab = dynamic(() => import('@/components/labs2d/Module6Lab').then((m) => m.Module6Lab));
const Module7Lab = dynamic(() => import('@/components/labs2d/Module7Lab').then((m) => m.Module7Lab));
const Module8Lab = dynamic(() => import('@/components/labs2d/Module8Lab').then((m) => m.Module8Lab));
const Module9Lab = dynamic(() => import('@/components/labs2d/Module9Lab').then((m) => m.Module9Lab));

const subscribe = () => () => {};

function LabBoundary({ children }: { children: React.ReactNode }) {
  const isClient = useSyncExternalStore(subscribe, () => true, () => false);
  // Let the server send the lab inline so it remains visible without JavaScript.
  // Client-side navigation gets its own loading placeholder.
  const [clientBoundary] = useState(isClient);
  if (!clientBoundary) return <>{children}</>;
  return (
    <Suspense
      fallback={
        <div role="status" aria-busy="true" className="grid min-h-[480px] place-items-center rounded-xl bg-[var(--bg-subtle)] text-sm text-[var(--text-muted)] sm:min-h-[590px]">
          Ielādē laboratoriju…
        </div>
      }
    >
      {children}
    </Suspense>
  );
}

const Module1Scene = dynamic(() => import('@/components/scenes3d/Module1Scene').then((m) => m.Module1Scene));
const Module2Scene = dynamic(() => import('@/components/scenes3d/Module2Scene').then((m) => m.Module2Scene));
const Module3Scene = dynamic(() => import('@/components/scenes3d/Module3Scene').then((m) => m.Module3Scene));
const Module4Scene = dynamic(() => import('@/components/scenes3d/Module4Scene').then((m) => m.Module4Scene));
const Module5Scene = dynamic(() => import('@/components/scenes3d/Module5Scene').then((m) => m.Module5Scene));
const Module6Scene = dynamic(() => import('@/components/scenes3d/Module6Scene').then((m) => m.Module6Scene));
const Module7Scene = dynamic(() => import('@/components/scenes3d/Module7Scene').then((m) => m.Module7Scene));
const Module8Scene = dynamic(() => import('@/components/scenes3d/Module8Scene').then((m) => m.Module8Scene));
const Module9Scene = dynamic(() => import('@/components/scenes3d/Module9Scene').then((m) => m.Module9Scene));

function DeferredScene({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setReady(true);
        observer.disconnect();
      }
    }, { rootMargin: '350px' });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  // Loading Three.js must not suspend the lesson while a learner types notes.
  const loading = (
    <div className="grid min-h-[480px] place-items-center rounded-xl bg-[var(--bg-subtle)] text-sm text-[var(--text-muted)] sm:min-h-[590px]">
      Ielādē 3D skatu…
    </div>
  );
  return (
    <div ref={ref}>
      <Suspense fallback={loading}>{ready ? children : loading}</Suspense>
    </div>
  );
}

export function ModuleView({ moduleId }: { moduleId: number }) {
  // Synchronized 2D <-> 3D states for Module 2 and Module 5
  const [m2Algo, setM2Algo] = useState<'bfs' | 'dfs' | 'astar'>('astar');
  const [m5Temp, setM5Temp] = useState<number>(26);
  const [m5Humidity, setM5Humidity] = useState<number>(58);

  const moduleData = getModuleById(moduleId) ?? getModuleById(1)!;

  let lab2d: React.ReactNode = null;
  let scene3d: React.ReactNode = null;

  switch (moduleData.id) {
    case 1:
      lab2d = <Module1Lab />;
      scene3d = <Module1Scene key="scene-1" />;
      break;
    case 2:
      lab2d = <Module2Lab selectedAlgo={m2Algo} onAlgoChange={setM2Algo} />;
      scene3d = <>
        {m2Algo === 'dfs' && <p className="mb-2 text-sm text-[var(--text-muted)]">
          3D reljefa skatā var salīdzināt BFS un A*. DFS soļi ir redzami 2D laboratorijā.
        </p>}
        <Module2Scene key="scene-2" mode={m2Algo === 'bfs' ? 'bfs' : 'astar'} />
      </>;
      break;
    case 3:
      lab2d = <Module3Lab />;
      scene3d = <Module3Scene key="scene-3" />;
      break;
    case 4:
      lab2d = <Module4Lab />;
      scene3d = <Module4Scene key="scene-4" />;
      break;
    case 5:
      lab2d = (
        <Module5Lab
          temp={m5Temp}
          humidity={m5Humidity}
          onTempChange={setM5Temp}
          onHumidityChange={setM5Humidity}
        />
      );
      scene3d = <Module5Scene key="scene-5" temp={m5Temp} humidity={m5Humidity} />;
      break;
    case 6:
      lab2d = <Module6Lab />;
      scene3d = <Module6Scene key="scene-6" />;
      break;
    case 7:
      lab2d = <Module7Lab />;
      scene3d = <Module7Scene key="scene-7" />;
      break;
    case 8:
      lab2d = <Module8Lab />;
      scene3d = <Module8Scene key="scene-8" />;
      break;
    case 9:
      lab2d = <Module9Lab />;
      scene3d = <Module9Scene key="scene-9" />;
      break;
  }

  return (
    <LessonTemplate
      key={moduleData.id}
      moduleData={moduleData}
      lab2d={<LabBoundary key={moduleData.id}>{lab2d}</LabBoundary>}
      scene3d={<DeferredScene>{scene3d}</DeferredScene>}
    />
  );
}
