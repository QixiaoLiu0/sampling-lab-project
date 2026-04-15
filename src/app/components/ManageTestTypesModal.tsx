import { useState, useEffect } from 'react';
import { X, Edit2, Save, XCircle, Plus, Trash2, Info } from 'lucide-react';
import { useTestTypes, TestType } from '../contexts/TestTypesContext';

interface ManageTestTypesModalProps {
  isOpen: boolean;
  onClose: () => void;
  canEdit: boolean;
  userRole: 'staff' | 'admin' | 'superadmin';
  userName: string;
}

export default function ManageTestTypesModal({
  isOpen,
  onClose,
  canEdit,
  userRole,
  userName
}: ManageTestTypesModalProps) {
  const { testTypes, addTestType, updateTestType, deleteTestType, toggleTestTypeActive, resetToDefaults } = useTestTypes();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<TestType>>({});
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTestType, setNewTestType] = useState<Partial<TestType>>({
    name: '',
    description: '',
    color: 'bg-purple-100',
    iconColor: 'bg-purple-600',
    borderColor: 'border-purple-400',
    category: '',
    isActive: true,
    hasSubtests: false,
    parameters: []
  });

  useEffect(() => {
    if (isOpen) {
      setEditingId(null);
      setEditForm({});
      setIsAddingNew(false);
      setNewTestType({
        name: '',
        description: '',
        color: 'bg-purple-100',
        iconColor: 'bg-purple-600',
        borderColor: 'border-purple-400',
        category: '',
        isActive: true,
        hasSubtests: false,
        parameters: []
      });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleEdit = (testType: TestType) => {
    setEditingId(testType.id);
    setEditForm({ ...testType });
  };

  const handleSave = () => {
    if (!editingId || !editForm) return;

    updateTestType(editingId, {
      ...editForm,
      modifiedBy: userName,
      modifiedDate: new Date().toISOString().split('T')[0]
    });
    setEditingId(null);
    setEditForm({});
  };

  const handleCancel = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleToggleActive = (id: string) => {
    if (!canEdit) return;
    
    const testType = testTypes.find(tt => tt.id === id);
    if (testType) {
      updateTestType(id, {
        isActive: !testType.isActive,
        modifiedBy: userName,
        modifiedDate: new Date().toISOString().split('T')[0]
      });
    }
  };

  const handleAddNew = () => {
    if (!newTestType.name) {
      alert('Please fill in the Test Type Name');
      return;
    }

    // Generate new ID
    const maxId = Math.max(...testTypes.map(tt => parseInt(tt.id.split('-')[1])));
    const newId = `TT-${String(maxId + 1).padStart(3, '0')}`;

    const newType: TestType = {
      id: newId,
      name: newTestType.name!,
      description: newTestType.description || '',
      color: newTestType.color!,
      iconColor: newTestType.iconColor!,
      borderColor: newTestType.borderColor!,
      category: newTestType.name!, // Category is same as name
      isActive: true,
      hasSubtests: newTestType.hasSubtests || false,
      createdBy: userName,
      createdDate: new Date().toISOString().split('T')[0],
      parameters: newTestType.parameters || []
    };

    addTestType(newType);
    setIsAddingNew(false);
    setNewTestType({
      name: '',
      description: '',
      color: 'bg-purple-100',
      iconColor: 'bg-purple-600',
      borderColor: 'border-purple-400',
      category: '',
      isActive: true,
      hasSubtests: false,
      parameters: []
    });
  };

  const handleCancelNew = () => {
    setIsAddingNew(false);
    setNewTestType({
      name: '',
      description: '',
      color: 'bg-purple-100',
      iconColor: 'bg-purple-600',
      borderColor: 'border-purple-400',
      category: '',
      isActive: true,
      hasSubtests: false,
      parameters: []
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden border-2 border-blue-300">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              {canEdit ? 'Manage Test Types' : 'View Test Types'}
            </h2>
            <p className="text-sm text-blue-100 mt-1">
              Configure laboratory test type categories
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {!canEdit && (
            <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-blue-900 font-medium">View Only Mode</p>
                <p className="text-sm text-blue-700 mt-1">
                  You don't have permission to edit test types. Contact an administrator for changes.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {testTypes.map((testType) => (
              <div
                key={testType.id}
                className={`bg-white/95 backdrop-blur-sm rounded-xl p-6 shadow-lg border-2 ${
                  editingId === testType.id
                    ? 'border-blue-500'
                    : testType.isActive
                    ? testType.borderColor
                    : 'border-gray-300'
                } transition`}
              >
                {editingId === testType.id ? (
                  // Edit Mode
                  <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`${editForm.color || testType.color} p-3 rounded-lg`}>
                          <div className={`w-6 h-6 ${editForm.iconColor || testType.iconColor} rounded`}></div>
                        </div>
                        <div className="text-xs text-gray-500">
                          ID: {testType.id}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={handleSave}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                        >
                          <Save className="w-4 h-4" />
                          Save
                        </button>
                        <button
                          onClick={handleCancel}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                        >
                          <XCircle className="w-4 h-4" />
                          Cancel
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Test Type Name
                        </label>
                        <input
                          type="text"
                          value={editForm.name || ''}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Category
                        </label>
                        <input
                          type="text"
                          value={editForm.category || ''}
                          disabled
                          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={editForm.description || ''}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Background Color
                        </label>
                        <select
                          value={editForm.color || ''}
                          onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                        >
                          <option value="bg-purple-100">Purple</option>
                          <option value="bg-blue-100">Blue</option>
                          <option value="bg-green-100">Green</option>
                          <option value="bg-orange-100">Orange</option>
                          <option value="bg-cyan-100">Cyan</option>
                          <option value="bg-pink-100">Pink</option>
                          <option value="bg-yellow-100">Yellow</option>
                          <option value="bg-red-100">Red</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Icon Color
                        </label>
                        <select
                          value={editForm.iconColor || ''}
                          onChange={(e) => setEditForm({ ...editForm, iconColor: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                        >
                          <option value="bg-purple-600">Purple</option>
                          <option value="bg-blue-600">Blue</option>
                          <option value="bg-green-600">Green</option>
                          <option value="bg-orange-600">Orange</option>
                          <option value="bg-cyan-600">Cyan</option>
                          <option value="bg-pink-600">Pink</option>
                          <option value="bg-yellow-600">Yellow</option>
                          <option value="bg-red-600">Red</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Border Color
                        </label>
                        <select
                          value={editForm.borderColor || ''}
                          onChange={(e) => setEditForm({ ...editForm, borderColor: e.target.value })}
                          className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                        >
                          <option value="border-purple-400">Purple</option>
                          <option value="border-blue-400">Blue</option>
                          <option value="border-green-400">Green</option>
                          <option value="border-orange-400">Orange</option>
                          <option value="border-cyan-400">Cyan</option>
                          <option value="border-pink-400">Pink</option>
                          <option value="border-yellow-400">Yellow</option>
                          <option value="border-red-400">Red</option>
                        </select>
                      </div>
                    </div>

                    {/* Parameters Editor */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Parameters
                      </label>
                      <div className="space-y-2">
                        {(editForm.parameters || []).map(param => (
                          <div key={param.id} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={param.name}
                              onChange={(e) => {
                                const newParams = (editForm.parameters || []).map(p => 
                                  p.id === param.id ? { ...p, name: e.target.value } : p
                                );
                                setEditForm({ ...editForm, parameters: newParams });
                              }}
                              placeholder="Parameter Name"
                              className="flex-1 px-3 py-1.5 border-2 border-gray-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                            />
                            <input
                              type="text"
                              value={param.unit}
                              onChange={(e) => {
                                const newParams = (editForm.parameters || []).map(p => 
                                  p.id === param.id ? { ...p, unit: e.target.value } : p
                                );
                                setEditForm({ ...editForm, parameters: newParams });
                              }}
                              placeholder="Unit"
                              className="w-32 px-3 py-1.5 border-2 border-gray-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                            />
                            <button
                              onClick={() => {
                                const newParams = (editForm.parameters || []).filter(p => p.id !== param.id);
                                setEditForm({ ...editForm, parameters: newParams });
                              }}
                              className="p-1.5 text-red-500 hover:bg-red-50 rounded transition"
                              title="Delete Parameter"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        <button
                          onClick={() => {
                            const newParam = { id: `P-${Date.now()}-${Math.floor(Math.random() * 1000)}`, name: '', unit: '' };
                            setEditForm({ ...editForm, parameters: [...(editForm.parameters || []), newParam] });
                          }}
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium mt-2 p-1.5 hover:bg-blue-50 rounded transition"
                        >
                          <Plus className="w-4 h-4" /> Add Parameter
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className={`${testType.color} p-3 rounded-lg`}>
                          <div className={`w-8 h-8 ${testType.iconColor} rounded`}></div>
                        </div>
                        <div>
                          <div className="flex items-center gap-3">
                            <h3 className="text-xl font-bold text-gray-900">{testType.name}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              testType.isActive
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {testType.isActive ? 'Active' : 'Inactive'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{testType.description}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span>ID: {testType.id}</span>
                            <span>•</span>
                            <span>Category: {testType.category}</span>
                          </div>
                          
                          {/* Display Parameters */}
                          <div className="mt-3">
                            {testType.parameters && testType.parameters.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {testType.parameters.map(param => (
                                  <span 
                                    key={param.id} 
                                    className="inline-flex items-center px-2 py-1 rounded bg-slate-100 text-slate-700 text-xs font-medium border border-slate-300"
                                  >
                                    {param.name} {param.unit ? `(${param.unit})` : ''}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-gray-500 italic">No parameters defined</p>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {canEdit && (
                          <>
                            <button
                              onClick={() => handleToggleActive(testType.id)}
                              className={`px-4 py-2 rounded-lg font-medium transition ${
                                testType.isActive
                                  ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                                  : 'bg-green-100 text-green-700 hover:bg-green-200'
                              }`}
                            >
                              {testType.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            <button
                              onClick={() => handleEdit(testType)}
                              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                            >
                              <Edit2 className="w-4 h-4" />
                              Edit
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Created By</p>
                        <p className="text-sm font-semibold text-gray-900">{testType.createdBy}</p>
                        <p className="text-xs text-gray-500">{testType.createdDate}</p>
                      </div>
                      {testType.modifiedBy && (
                        <div>
                          <p className="text-xs text-gray-600 mb-1">Last Modified By</p>
                          <p className="text-sm font-semibold text-gray-900">{testType.modifiedBy}</p>
                          <p className="text-xs text-gray-500">{testType.modifiedDate}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {canEdit && (
            <div className="mt-4">
              <button
                onClick={() => setIsAddingNew(true)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                <Plus className="w-4 h-4" />
                Add New Test Type
              </button>
            </div>
          )}

          {isAddingNew && (
            <div className="mt-4">
              <div className="bg-white/95 backdrop-blur-sm rounded-xl p-6 shadow-lg border-2 border-blue-500 transition">
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`${newTestType.color} p-3 rounded-lg`}>
                        <div className={`w-6 h-6 ${newTestType.iconColor} rounded`}></div>
                      </div>
                      <div className="text-xs text-gray-500">
                        ID: New
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleAddNew}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                      >
                        <Save className="w-4 h-4" />
                        Save
                      </button>
                      <button
                        onClick={handleCancelNew}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Test Type Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newTestType.name || ''}
                        onChange={(e) => setNewTestType({ ...newTestType, name: e.target.value })}
                        placeholder="e.g., ICP, IC, Alkalinity"
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      value={newTestType.description || ''}
                      onChange={(e) => setNewTestType({ ...newTestType, description: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Background Color
                      </label>
                      <select
                        value={newTestType.color || ''}
                        onChange={(e) => setNewTestType({ ...newTestType, color: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      >
                        <option value="bg-purple-100">Purple</option>
                        <option value="bg-blue-100">Blue</option>
                        <option value="bg-green-100">Green</option>
                        <option value="bg-orange-100">Orange</option>
                        <option value="bg-cyan-100">Cyan</option>
                        <option value="bg-pink-100">Pink</option>
                        <option value="bg-yellow-100">Yellow</option>
                        <option value="bg-red-100">Red</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Icon Color
                      </label>
                      <select
                        value={newTestType.iconColor || ''}
                        onChange={(e) => setNewTestType({ ...newTestType, iconColor: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      >
                        <option value="bg-purple-600">Purple</option>
                        <option value="bg-blue-600">Blue</option>
                        <option value="bg-green-600">Green</option>
                        <option value="bg-orange-600">Orange</option>
                        <option value="bg-cyan-600">Cyan</option>
                        <option value="bg-pink-600">Pink</option>
                        <option value="bg-yellow-600">Yellow</option>
                        <option value="bg-red-600">Red</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Border Color
                      </label>
                      <select
                        value={newTestType.borderColor || ''}
                        onChange={(e) => setNewTestType({ ...newTestType, borderColor: e.target.value })}
                        className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                      >
                        <option value="border-purple-400">Purple</option>
                        <option value="border-blue-400">Blue</option>
                        <option value="border-green-400">Green</option>
                        <option value="border-orange-400">Orange</option>
                        <option value="border-cyan-400">Cyan</option>
                        <option value="border-pink-400">Pink</option>
                        <option value="border-yellow-400">Yellow</option>
                        <option value="border-red-400">Red</option>
                      </select>
                    </div>
                  </div>

                  {/* Parameters for New Test Type */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Parameters
                    </label>
                    <div className="space-y-2">
                      {(newTestType.parameters || []).map(param => (
                        <div key={param.id} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={param.name}
                            onChange={(e) => {
                              const newParams = (newTestType.parameters || []).map(p => 
                                p.id === param.id ? { ...p, name: e.target.value } : p
                              );
                              setNewTestType({ ...newTestType, parameters: newParams });
                            }}
                            placeholder="Parameter Name"
                            className="flex-1 px-3 py-1.5 border-2 border-gray-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                          />
                          <input
                            type="text"
                            value={param.unit}
                            onChange={(e) => {
                              const newParams = (newTestType.parameters || []).map(p => 
                                p.id === param.id ? { ...p, unit: e.target.value } : p
                              );
                              setNewTestType({ ...newTestType, parameters: newParams });
                            }}
                            placeholder="Unit"
                            className="w-32 px-3 py-1.5 border-2 border-gray-300 rounded focus:border-blue-500 focus:outline-none text-sm"
                          />
                          <button
                            onClick={() => {
                              const newParams = (newTestType.parameters || []).filter(p => p.id !== param.id);
                              setNewTestType({ ...newTestType, parameters: newParams });
                            }}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded transition"
                            title="Delete Parameter"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => {
                          const newParam = { id: `P-${Date.now()}-${Math.floor(Math.random() * 1000)}`, name: '', unit: '' };
                          setNewTestType({ ...newTestType, parameters: [...(newTestType.parameters || []), newParam] });
                        }}
                        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-medium mt-2 p-1.5 hover:bg-blue-50 rounded transition"
                      >
                        <Plus className="w-4 h-4" /> Add Parameter
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <input
                      type="checkbox"
                      id="hasSubtests"
                      checked={newTestType.hasSubtests || false}
                      onChange={(e) => setNewTestType({ ...newTestType, hasSubtests: e.target.checked })}
                      className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    />
                    <label htmlFor="hasSubtests" className="text-sm font-medium text-gray-700 cursor-pointer">
                      This test type includes subtests
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              {testTypes.filter(tt => tt.isActive).length} of {testTypes.length} test types active
            </div>
            {userRole === 'superadmin' && (
              <button
                onClick={() => {
                  if (confirm('Are you sure you want to reset all test types to defaults? This will remove any custom test types you have created.')) {
                    resetToDefaults();
                  }
                }}
                className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 transition"
              >
                Reset to Defaults
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-600 text-white font-medium rounded-lg hover:bg-gray-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}