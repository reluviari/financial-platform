import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { JourneyTimelineEntry } from '../api/types';

type JourneyTraceContextValue = {
  timeline: JourneyTimelineEntry[];
  activeNodes: Set<string>;
  append: (entry: JourneyTimelineEntry) => void;
  activateNode: (nodeId: string) => void;
  reset: () => void;
};

const JourneyTraceContext = createContext<JourneyTraceContextValue | null>(null);

export function JourneyTraceProvider({ children }: { children: ReactNode }) {
  const [timeline, setTimeline] = useState<JourneyTimelineEntry[]>([]);
  const [activeNodes, setActiveNodes] = useState<Set<string>>(new Set(['portal']));

  const append = useCallback((entry: JourneyTimelineEntry) => {
    setTimeline((prev) => [...prev, entry]);
  }, []);

  const activateNode = useCallback((nodeId: string) => {
    setActiveNodes((prev) => new Set([...prev, nodeId]));
  }, []);

  const reset = useCallback(() => {
    setTimeline([]);
    setActiveNodes(new Set(['portal']));
  }, []);

  const value = useMemo(
    () => ({ timeline, activeNodes, append, activateNode, reset }),
    [timeline, activeNodes, append, activateNode, reset],
  );

  return (
    <JourneyTraceContext.Provider value={value}>{children}</JourneyTraceContext.Provider>
  );
}

export function useJourneyTrace(): JourneyTraceContextValue {
  const ctx = useContext(JourneyTraceContext);
  if (!ctx) throw new Error('useJourneyTrace must be used within JourneyTraceProvider');
  return ctx;
}
