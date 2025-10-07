import { useState, useEffect } from 'react';

function Recipes() {
  const [recipes, setRecipes] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    ingredients: '',
    notes: '',
    prepSteps: [],
    servings: 4
  });

  // Load recipes from local storage on mount
  useEffect(() => {
    const storedRecipes = localStorage.getItem('mealMergeRecipes');
    if (storedRecipes) {
      setRecipes(JSON.parse(storedRecipes));
    }
  }, []);

  // Save recipes to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('mealMergeRecipes', JSON.stringify(recipes));
  }, [recipes]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.ingredients.trim()) {
      alert('Please fill in recipe name and ingredients');
      return;
    }

    const newRecipe = {
      id: Date.now(),
      name: formData.name.trim(),
      ingredients: formData.ingredients.trim(),
      notes: formData.notes.trim(),
      prepSteps: formData.prepSteps,
      servings: formData.servings,
      createdAt: new Date().toISOString()
    };

    setRecipes(prev => [newRecipe, ...prev]);
    
    // Reset form
    setFormData({
      name: '',
      ingredients: '',
      notes: '',
      prepSteps: [],
      servings: 4
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      const updatedRecipes = recipes.filter(recipe => recipe.id !== id);
      setRecipes(updatedRecipes);
      localStorage.setItem('mealMergeRecipes', JSON.stringify(updatedRecipes));
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-green-dark mb-6">Recipes</h2>
      
      {/* Add Recipe Form */}
      <div className="bg-cream rounded-2xl shadow-md p-6 mb-8 border-2 border-green-soft">
        <h3 className="text-xl font-semibold text-green-dark mb-4">Add New Recipe</h3>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-green-dark mb-2">
              Recipe Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., Spaghetti Carbonara"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="servings" className="block text-sm font-medium text-green-dark mb-2">
              Number of Servings <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="servings"
              name="servings"
              min="1"
              value={formData.servings}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="e.g., 4"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="ingredients" className="block text-sm font-medium text-green-dark mb-2">
              Ingredients <span className="text-red-500">*</span>
            </label>
            <textarea
              id="ingredients"
              name="ingredients"
              value={formData.ingredients}
              onChange={handleInputChange}
              rows="6"
              className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="List ingredients, one per line&#10;e.g.,&#10;400g spaghetti&#10;200g pancetta&#10;4 eggs&#10;100g parmesan cheese"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="notes" className="block text-sm font-medium text-green-dark mb-2">
              Notes (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows="4"
              className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Add cooking instructions, tips, or any other notes..."
            />
          </div>

          {/* Prep Steps */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-green-dark mb-2">
              Prep Steps (Optional)
            </label>
            <p className="text-xs text-gray-600 mb-2">Add advance preparation tasks with timing (e.g., marinating, defrosting)</p>
            {formData.prepSteps.map((step, index) => (
              <div key={index} className="space-y-2 mb-3 p-3 bg-pastel-green-light rounded-xl border border-green-soft">
                <input
                  type="text"
                  value={step.description}
                  onChange={(e) => {
                    const newSteps = [...formData.prepSteps];
                    newSteps[index].description = e.target.value;
                    setFormData(prev => ({ ...prev, prepSteps: newSteps }));
                  }}
                  className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="e.g., Start bread dough"
                />
                <div className="flex gap-2 items-center">
                  <div className="flex-1">
                    <label className="text-xs text-gray-600 mb-1 block">Min hours before</label>
                    <input
                      type="number"
                      min="1"
                      value={step.minHoursBeforeMeal}
                      onChange={(e) => {
                        const newSteps = [...formData.prepSteps];
                        newSteps[index].minHoursBeforeMeal = parseInt(e.target.value) || 1;
                        setFormData(prev => ({ ...prev, prepSteps: newSteps }));
                      }}
                      className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Min"
                    />
                  </div>
                  <div className="flex-1">
                    <label className="text-xs text-gray-600 mb-1 block">Max hours before</label>
                    <input
                      type="number"
                      min="1"
                      value={step.maxHoursBeforeMeal}
                      onChange={(e) => {
                        const newSteps = [...formData.prepSteps];
                        newSteps[index].maxHoursBeforeMeal = parseInt(e.target.value) || 1;
                        setFormData(prev => ({ ...prev, prepSteps: newSteps }));
                      }}
                      className="w-full px-3 py-2 border-2 border-green-soft rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      placeholder="Max"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newSteps = formData.prepSteps.filter((_, i) => i !== index);
                      setFormData(prev => ({ ...prev, prepSteps: newSteps }));
                    }}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors mt-5"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => {
                setFormData(prev => ({
                  ...prev,
                  prepSteps: [...prev.prepSteps, { description: '', minHoursBeforeMeal: 12, maxHoursBeforeMeal: 24 }]
                }));
              }}
              className="w-full px-3 py-2 text-sm font-medium text-green-600 bg-pastel-green rounded-xl hover:bg-green-100 transition-colors"
            >
              + Add Prep Step
            </button>
          </div>

          <button
            type="submit"
            className="w-full bg-green-600 text-white py-2 px-4 rounded-xl hover:bg-green-700 transition-colors duration-200 font-semibold shadow-md"
          >
            Add Recipe
          </button>
        </form>
      </div>

      {/* Recipe List */}
      <div>
        <h3 className="text-xl font-semibold text-green-dark mb-4">
          Your Recipes {recipes.length > 0 && `(${recipes.length})`}
        </h3>
        
        {recipes.length === 0 ? (
          <div className="bg-cream rounded-2xl shadow-md p-8 text-center border-2 border-green-soft">
            <p className="text-gray-600">No recipes yet. Add your first recipe above!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {recipes.map((recipe) => (
              <div key={recipe.id} className="bg-cream rounded-2xl shadow-md p-6 border-2 border-green-soft">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="text-xl font-semibold text-green-dark">{recipe.name}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Makes {recipe.servings || 4} {(recipe.servings || 4) === 1 ? 'serving' : 'servings'}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(recipe.id)}
                    className="text-red-500 hover:text-red-700 transition-colors duration-200"
                    aria-label="Delete recipe"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
                
                <div className="mb-3">
                  <h5 className="text-sm font-semibold text-green-dark mb-2">Ingredients:</h5>
                  <div className="text-gray-700 whitespace-pre-line bg-pastel-green-light p-3 rounded-xl">
                    {recipe.ingredients}
                  </div>
                </div>
                
                {recipe.notes && (
                  <div className="mb-3">
                    <h5 className="text-sm font-semibold text-green-dark mb-2">Notes:</h5>
                    <div className="text-gray-700 whitespace-pre-line bg-pastel-green-light p-3 rounded-xl">
                      {recipe.notes}
                    </div>
                  </div>
                )}
                
                {recipe.prepSteps && recipe.prepSteps.length > 0 && (
                  <div>
                    <h5 className="text-sm font-semibold text-green-dark mb-2">Prep Steps:</h5>
                    <div className="bg-orange-50 p-3 rounded-xl space-y-2">
                      {recipe.prepSteps.map((step, idx) => {
                        // Support both old format (hoursBeforeMeal) and new format (min/max)
                        const minHours = step.minHoursBeforeMeal || step.hoursBeforeMeal || 1;
                        const maxHours = step.maxHoursBeforeMeal || step.hoursBeforeMeal || 1;
                        const timeRange = minHours === maxHours 
                          ? `${minHours}h before` 
                          : `${minHours}-${maxHours}h before`;
                        
                        return (
                          <div key={idx} className="flex items-start gap-2 text-sm">
                            <span className="text-orange-600 font-semibold">⏰</span>
                            <span className="text-gray-700">
                              <span className="font-semibold">{timeRange}:</span> {step.description}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                
                <div className="mt-3 text-xs text-gray-400">
                  Added {new Date(recipe.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Recipes;
