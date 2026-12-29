'use client';

import React, { useState } from 'react';
import { getModuleById } from '@/data/curriculum';
import { LessonTemplate } from '@/components/layout/LessonTemplate';
import { Module1Lab } from '@/components/labs2d/Module1Lab';
import { Module2Lab } from '@/components/labs2d/Module2Lab';
import { Module3Lab } from '@/components/labs2d/Module3Lab';
import { Module4Lab } from '@/components/labs2d/Module4Lab';
import { Module5Lab } from '@/components/labs2d/Module5Lab';
import { Module6Lab } from '@/components/labs2d/Module6Lab';
import { Module7Lab } from '@/components/labs2d/Module7Lab';
import { Module8Lab } from '@/components/labs2d/Module8Lab';
import { Module9Lab } from '@/components/labs2d/Module9Lab';
import { Module1Scene } from '@/components/scenes3d/Module1Scene';
import { Module2Scene } from '@/components/scenes3d/Module2Scene';
import { Module3Scene } from '@/components/scenes3d/Module3Scene';
import { Module4Scene } from '@/components/scenes3d/Module4Scene';
import { Module5Scene } from '@/components/scenes3d/Module5Scene';
import { Module6Scene } from '@/components/scenes3d/Module6Scene';
import { Module7Scene } from '@/components/scenes3d/Module7Scene';
import { Module8Scene } from '@/components/scenes3d/Module8Scene';
import { Module9Scene } from '@/components/scenes3d/Module9Scene';

interface ModuleViewProps {
  moduleId: number;
  onNavigateModule: (id: number) => void;
  onGoDashboard: () => void;
}

export function ModuleView({
  moduleId,
  onNavigateModule,
  onGoDashboard,
}: ModuleViewProps) {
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
      lab2d={lab2d}
      scene3d={scene3d}
      onNavigateModule={onNavigateModule}
      onGoDashboard={onGoDashboard}
    />
  );
}
