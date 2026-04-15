import { useState, useEffect } from 'react';
import { X, Plus, ChevronDown } from 'lucide-react';
import { useTestTypes } from '../contexts/TestTypesContext';
import { useUser } from '../contexts/UserContext';

interface AddParameterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddParameter: (parameterData: {
    parameter: string;
    result: string;
    unit: string;
    limit: string;
    status: 'Pass' | 'Fail' | 'Warning';
  }) => void;
  testName: string;
}

export default function AddParameterModal({ isOpen, onClose, onAddParameter, testName }: AddParameterModalProps) {
  const { testTypes, updateTestType } = useTestTypes();
  const { user } = useUser();
  const currentTestType = testTypes.find(t => t.name === testName);
  
  const predefinedParameters = currentTestType?.parameters || [];
  const isStaff = user?.role === 'staff';

  const [selectedParamId, setSelectedParamId] = useState<string>('');
  const [parameter, setParameter] = useState('');
  const [result, setResult] = useState('');
  const [unit, setUnit] = useState('');
  const [limit, setLimit] = useState('');
  const [status, setStatus] = useState<'Pass' | 'Fail' | 'Warning'>('Pass');

  useEffect(() => {
    if (isOpen) {
      // Auto-select first parameter if available, otherwise default to custom
      if (predefinedParameters.length > 0) {
        setSelectedParamId(''); // Keep it empty initially so they have to choose
      } else if (!isStaff) {
        setSelectedParamId('custom');
      }
    }
  }, [isOpen, predefinedParameters.length, isStaff]);

  const handleParameterSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedParamId(val);
    
    if (val !== 'custom' && val !== '') {
      const param = predefinedParameters.find(p => p.id === val);
      if (param) {
        setParameter(param.name);
        setUnit(param.unit);
      }
    } else if (val === 'custom') {
      setParameter('');
      setUnit('');
    }
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedParamId) {
      alert('Please select a parameter');
      return;
    }

    if (!parameter.trim() || !result.trim()) {
      alert('Please fill in the parameter name and result');
      return;
    }

    // Sync back custom parameter to the global context if needed
    if (selectedParamId === 'custom' && currentTestType) {
      const newParam = {
        id: `P-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        name: parameter.trim(),
        unit: unit.trim()
      };
      
      updateTestType(currentTestType.id, {
        parameters: [...predefinedParameters, newParam]
      });
    }

    onAddParameter({
      parameter: parameter.trim(),
      result: result.trim(),
      unit: unit.trim(),
      limit: limit.trim(),
      status
    });

    // Reset form
    setSelectedParamId('');
    setParameter('');
    setResult('');
    setUnit('');
    setLimit('');
    setStatus('Pass');
  };

  const handleClose = () => {
    // Reset form
    setSelectedParamId('');
    setParameter('');
    setResult('');
    setUnit('');
    setLimit('');
    setStatus('Pass');
    onClose();
  };

  const isCustom = selectedParamId === 'custom';

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border-2 border-blue-300">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-500 to-purple-500 p-6 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="bg-white/20 p-2 rounded-lg">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Add Parameter</h2>
              <p className="text-sm text-white/90">{testName}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-3">
          {/* Select Parameter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Parameter <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                value={selectedParamId}
                onChange={handleParameterSelect}
                className="w-full px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition appearance-none"
                required
              >
                <option value="" disabled>Select a parameter...</option>
                {predefinedParameters.map(param => (
                  <option key={param.id} value={param.id}>
                    {param.name} {param.unit ? `(${param.unit})` : ''}
                  </option>
                ))}
                {!isStaff && (
                  <option value="custom" className="font-bold text-blue-600">
                    + Create Custom Parameter
                  </option>
                )}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Parameter Name (Only for custom) */}
          {isCustom && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Custom Parameter Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={parameter}
                onChange={(e) => setParameter(e.target.value)}
                placeholder="e.g., Li TM, Be DM, Chloride"
                className="w-full px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition"
                required={isCustom}
              />
            </div>
          )}

          {/* Result */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Result <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={result}
              onChange={(e) => setResult(e.target.value)}
              placeholder="e.g., 0.0025, 7.5, 150"
              className="w-full px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition"
              required
            />
          </div>

          {/* Unit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit
            </label>
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="e.g., mg/L, pH units, μS/cm"
              className="w-full px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition"
              disabled={!isCustom && !!unit}
            />
          </div>

          {/* Limit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Limit
            </label>
            <input
              type="text"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="e.g., 6.5-8.5, <250, 0.001-0.015"
              className="w-full px-4 py-2.5 bg-white border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-400 outline-none transition"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-4">
              {(['Pass', 'Warning', 'Fail'] as const).map((statusOption) => (
                <label
                  key={statusOption}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="status"
                    value={statusOption}
                    checked={status === statusOption}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-4 h-4 text-blue-600"
                  />
                  <span className={`text-sm font-medium ${
                    statusOption === 'Pass' ? 'text-green-700' :
                    statusOption === 'Warning' ? 'text-yellow-700' :
                    'text-red-700'
                  }`}>
                    {statusOption}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 transition shadow-lg"
            >
              Add Parameter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
