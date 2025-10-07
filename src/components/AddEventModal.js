import { useState, useEffect } from 'react';

function AddEventModal({ isOpen, onClose, onSave, day, mealType, recipes = [] }) {
  const [formData, setFormData] = useState({
    eventType: 'Home-cooked',
    eventName: '',
    numberOfPeople: 1,
    leftoverServings: 0,
  });
  const [useRecipeSelector, setUseRecipeSelector] = useState(true);
  const [selectedRecipeId, setSelectedRecipeId] = useState('');
  const [createLeftover, setCreateLeftover] = useState(false);
  const [leftoverData, setLeftoverData] = useState({
    name: '',
    servings: 1,
    notes: ''
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Reset selected recipe when modal opens or event type changes
  useEffect(() => {
    if (isOpen) {
      setSelectedRecipeId('');
      setUseRecipeSelector(formData.eventType === 'Home-cooked' && recipes.length > 0);
      setCreateLeftover(false);
      setLeftoverData({ name: '', servings: 1, notes: '' });
    }
  }, [isOpen, formData.eventType, recipes.length]);

  // Update event name when a recipe is selected
  useEffect(() => {
    if (selectedRecipeId && useRecipeSelector) {
      const recipe = recipes.find(r => r.id.toString() === selectedRecipeId);
      if (recipe) {
        handleChange('eventName', recipe.name);
      }
    }
  }, [selectedRecipeId, useRecipeSelector, recipes]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // If creating a leftover from Dining Out, add it to localStorage
    if (formData.eventType === 'Dining Out' && createLeftover && leftoverData.name.trim()) {
      const existingLeftovers = JSON.parse(localStorage.getItem('mealmerge_leftovers') || '[]');
      const newLeftover = {
        id: `left-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        title: leftoverData.name.trim(),
        servingsAvailable: leftoverData.servings || 1,
        notes: leftoverData.notes.trim()
      };
      existingLeftovers.unshift(newLeftover);
      localStorage.setItem('mealmerge_leftovers', JSON.stringify(existingLeftovers));
      window.dispatchEvent(new Event('storage'));
    }
    
    onSave({
      ...formData,
      day,
      mealType,
      recipeId: selectedRecipeId || null,
    });
    
    // Reset form
    setFormData({
      eventType: 'Home-cooked',
      eventName: '',
      numberOfPeople: 1,
      leftoverServings: 0,
    });
    setSelectedRecipeId('');
    setCreateLeftover(false);
    setLeftoverData({
      name: '',
      servings: 1,
      notes: ''
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-cream rounded-2xl shadow-xl max-w-md w-full p-6 border-2 border-green-soft">
        {/* Modal Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-green-dark">
            Add Event - {day} {mealType}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-green-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit}>
          {/* Event Type */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-green-dark mb-2">
              Event Type
            </label>
            <div className="space-y-2">
              {['Home-cooked', 'Dining Out', 'Skipped'].map((type) => (
                <label key={type} className="flex items-center cursor-pointer">
                  <input
                    type="radio"
                    name="eventType"
                    value={type}
                    checked={formData.eventType === type}
                    onChange={(e) => handleChange('eventType', e.target.value)}
                    className="w-4 h-4 text-green-600 focus:ring-green-500"
                  />
                  <span className="ml-2 text-green-dark">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Event Name / Recipe */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-green-dark mb-2">
              {formData.eventType === 'Home-cooked' ? 'Recipe' : 'Event Name'}
            </label>
            
            {formData.eventType === 'Home-cooked' && recipes.length > 0 ? (
              <>
                {useRecipeSelector ? (
                  <div className="space-y-2">
                    <select
                      value={selectedRecipeId}
                      onChange={(e) => setSelectedRecipeId(e.target.value)}
                      className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      required
                    >
                      <option value="">-- Select a recipe --</option>
                      {recipes.map((recipe) => (
                        <option key={recipe.id} value={recipe.id}>
                          {recipe.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setUseRecipeSelector(false);
                        setSelectedRecipeId('');
                        handleChange('eventName', '');
                      }}
                      className="text-xs text-orange-600 hover:text-orange-700 underline"
                    >
                      Or type manually
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={formData.eventName}
                      onChange={(e) => handleChange('eventName', e.target.value)}
                      className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="e.g., Spaghetti Carbonara"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setUseRecipeSelector(true)}
                      className="text-xs text-green-600 hover:text-green-700 underline"
                    >
                      Choose from saved recipes
                    </button>
                  </div>
                )}
              </>
            ) : (
              <input
                type="text"
                value={formData.eventName}
                onChange={(e) => handleChange('eventName', e.target.value)}
                className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., Spaghetti Carbonara"
                required
              />
            )}
          </div>

          {/* Number of People */}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-green-dark mb-2">
              Number of People Eating
            </label>
            <input
              type="number"
              min="1"
              value={formData.numberOfPeople}
              onChange={(e) => handleChange('numberOfPeople', parseInt(e.target.value))}
              className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Leftover Servings - Only show for Home-cooked */}
          {formData.eventType === 'Home-cooked' && (
            <div className="mb-6">
              <label className="block text-sm font-semibold text-green-dark mb-2">
                Leftover Servings Desired
              </label>
              <input
                type="number"
                min="0"
                value={formData.leftoverServings}
                onChange={(e) => handleChange('leftoverServings', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="e.g., 2"
              />
              <p className="text-xs text-gray-600 mt-1">Number of extra servings for leftovers (0 for none)</p>
            </div>
          )}

          {/* Add Leftover Option - Only show for Dining Out */}
          {formData.eventType === 'Dining Out' && (
            <div className="mb-6">
              <label className="flex items-center cursor-pointer mb-3">
                <input
                  type="checkbox"
                  checked={createLeftover}
                  onChange={(e) => setCreateLeftover(e.target.checked)}
                  className="w-4 h-4 text-orange-600 focus:ring-orange-500 rounded"
                />
                <span className="ml-2 text-sm font-semibold text-green-dark">
                  🥡 Bring home leftovers
                </span>
              </label>
              
              {createLeftover && (
                <div className="space-y-3 p-4 bg-orange-50 rounded-xl border-2 border-orange-200">
                  <div>
                    <label className="block text-xs font-semibold text-orange-900 mb-1">
                      Leftover Name
                    </label>
                    <input
                      type="text"
                      value={leftoverData.name}
                      onChange={(e) => setLeftoverData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border-2 border-orange-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
                      placeholder="e.g., Pasta from Italian Restaurant"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-orange-900 mb-1">
                      Servings
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={leftoverData.servings}
                      onChange={(e) => setLeftoverData(prev => ({ ...prev, servings: parseInt(e.target.value) || 1 }))}
                      className="w-full px-3 py-2 border-2 border-orange-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-orange-900 mb-1">
                      Notes (optional)
                    </label>
                    <textarea
                      value={leftoverData.notes}
                      onChange={(e) => setLeftoverData(prev => ({ ...prev, notes: e.target.value }))}
                      rows="2"
                      className="w-full px-3 py-2 border-2 border-orange-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm resize-none"
                      placeholder="e.g., Good for 2 days"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-semibold text-white bg-green-600 rounded-xl hover:bg-green-700 transition-colors shadow-md"
            >
              Save Event
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddEventModal;
