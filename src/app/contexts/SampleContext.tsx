import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { mockSamples } from '../data/mockData';

export interface Sample {
  id: string;
  cocNumber: string;
  type: string;
  collectionTime: string;
  status: 'Completed' | 'Testing' | 'Pending';
  category?: 'Inlet' | 'Outlet';
  remainingVolume?: number;
}

interface SampleContextType {
  samples: Sample[];
  addSample: (sample: Sample) => void;
  updateSample: (sampleId: string, updates: Partial<Sample>) => void;
  getSamplesByCOC: (cocNumber: string) => Sample[];
  getSample: (sampleId: string) => Sample | undefined;
  updateSampleVolume: (sampleId: string, newVolume: number) => void;
  deleteSample: (sampleId: string) => void;
}

const SampleContext = createContext<SampleContextType | undefined>(undefined);

export function SampleProvider({ children }: { children: ReactNode }) {
  const [samples, setSamples] = useState<Sample[]>(() => {
    const stored = localStorage.getItem('lims_samples');
    return stored ? JSON.parse(stored) : mockSamples;
  });

  // Save to localStorage whenever samples change
  useEffect(() => {
    localStorage.setItem('lims_samples', JSON.stringify(samples));
  }, [samples]);

  const addSample = (sample: Sample) => {
    setSamples(prev => [...prev, sample]);
  };

  const updateSample = (sampleId: string, updates: Partial<Sample>) => {
    setSamples(prev =>
      prev.map(sample =>
        sample.id === sampleId ? { ...sample, ...updates } : sample
      )
    );
  };

  const getSamplesByCOC = (cocNumber: string): Sample[] => {
    return samples.filter(s => s.cocNumber === cocNumber);
  };

  const getSample = (sampleId: string): Sample | undefined => {
    return samples.find(s => s.id === sampleId);
  };

  const updateSampleVolume = (sampleId: string, newVolume: number) => {
    setSamples(prev =>
      prev.map(sample =>
        sample.id === sampleId ? { ...sample, remainingVolume: newVolume } : sample
      )
    );
  };

  const deleteSample = (sampleId: string) => {
    setSamples(prev => prev.filter(sample => sample.id !== sampleId));
  };

  return (
    <SampleContext.Provider value={{ 
      samples, 
      addSample, 
      updateSample, 
      getSamplesByCOC, 
      getSample,
      updateSampleVolume,
      deleteSample 
    }}>
      {children}
    </SampleContext.Provider>
  );
}

export function useSample() {
  const context = useContext(SampleContext);
  if (context === undefined) {
    throw new Error('useSample must be used within a SampleProvider');
  }
  return context;
}