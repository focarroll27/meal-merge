import { useState, useEffect } from 'react';

function GroceryList() {
  const [groceryItems, setGroceryItems] = useState([]);
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => {
    // Load events and recipes from localStorage
    const savedEvents = localStorage.getItem('mealPlannerEvents');
    const savedRecipes = localStorage.getItem('mealMergeRecipes');
    const savedCheckedItems = localStorage.getItem('groceryCheckedItems');

    if (savedCheckedItems) {
      setCheckedItems(JSON.parse(savedCheckedItems));
    }

    if (!savedEvents || !savedRecipes) {
      setGroceryItems([]);
      return;
    }

    const events = JSON.parse(savedEvents);
    const recipes = JSON.parse(savedRecipes);

    // Filter for home-cooked events
    const homeCookedEvents = Object.values(events).filter(
      event => event.eventType === 'Home-cooked'
    );

    // Create a map to combine duplicate ingredients
    const ingredientMap = new Map();

    homeCookedEvents.forEach(event => {
      // Find the matching recipe
      const recipe = recipes.find(r => r.name === event.eventName);
      
      if (recipe && recipe.ingredients) {
        // Split ingredients by line
        const ingredientLines = recipe.ingredients
          .split('\n')
          .map(line => line.trim())
          .filter(line => line.length > 0);

        ingredientLines.forEach(ingredient => {
          // Extract ingredient name (simplified - just use the whole line)
          // You could enhance this to parse quantities and units
          const ingredientKey = ingredient.toLowerCase();
          
          if (ingredientMap.has(ingredientKey)) {
            const existing = ingredientMap.get(ingredientKey);
            ingredientMap.set(ingredientKey, {
              ...existing,
              count: existing.count + 1,
              meals: [...existing.meals, event.eventName]
            });
          } else {
            ingredientMap.set(ingredientKey, {
              original: ingredient,
              count: 1,
              meals: [event.eventName]
            });
          }
        });
      }
    });

    // Convert map to array and sort alphabetically
    const items = Array.from(ingredientMap.entries())
      .map(([key, value]) => ({
        id: key,
        name: value.original,
        count: value.count,
        meals: value.meals
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    setGroceryItems(items);
  }, []);

  const handleCheckboxChange = (itemId) => {
    const newCheckedItems = {
      ...checkedItems,
      [itemId]: !checkedItems[itemId]
    };
    setCheckedItems(newCheckedItems);
    localStorage.setItem('groceryCheckedItems', JSON.stringify(newCheckedItems));
  };

  const handleClearChecked = () => {
    if (window.confirm('Clear all checked items?')) {
      setCheckedItems({});
      localStorage.removeItem('groceryCheckedItems');
    }
  };

  const checkedCount = Object.values(checkedItems).filter(Boolean).length;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-green-dark">Grocery List</h2>
        <p className="text-gray-700 mt-2">
          Combined ingredients from all home-cooked meals this week
        </p>
      </div>

      {groceryItems.length === 0 ? (
        <div className="bg-cream rounded-2xl shadow-md p-8 text-center border-2 border-green-soft">
          <svg
            className="mx-auto h-12 w-12 text-gray-400 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
          <p className="text-gray-500 text-lg mb-2">No grocery items yet</p>
          <p className="text-gray-400 text-sm">
            Add home-cooked meals to your planner to generate a grocery list
          </p>
        </div>
      ) : (
        <div className="bg-cream rounded-2xl shadow-md border-2 border-green-soft">
          {/* Header with stats */}
          <div className="px-6 py-4 border-b border-green-soft bg-pastel-green">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-green-600">
                    {groceryItems.length}
                  </span>{' '}
                  {groceryItems.length === 1 ? 'item' : 'items'} total
                </p>
                {checkedCount > 0 && (
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold text-green-700">
                      {checkedCount}
                    </span>{' '}
                    purchased
                  </p>
                )}
              </div>
              {checkedCount > 0 && (
                <button
                  onClick={handleClearChecked}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Clear Checked
                </button>
              )}
            </div>
          </div>

          {/* Grocery items list */}
          <div className="divide-y divide-green-soft">
            {groceryItems.map((item) => (
              <div
                key={item.id}
                className={`px-6 py-4 hover:bg-pastel-green-light transition-colors ${
                  checkedItems[item.id] ? 'bg-pastel-green-light' : ''
                }`}
              >
                <label className="flex items-start cursor-pointer">
                  <input
                    type="checkbox"
                    checked={checkedItems[item.id] || false}
                    onChange={() => handleCheckboxChange(item.id)}
                    className="mt-1 w-5 h-5 text-green-600 rounded focus:ring-green-500 flex-shrink-0"
                  />
                  <div className="ml-3 flex-1">
                    <div
                      className={`text-green-dark font-semibold ${
                        checkedItems[item.id] ? 'line-through text-gray-400' : ''
                      }`}
                    >
                      {item.name}
                    </div>
                    {item.count > 1 && (
                      <div className="text-xs text-green-600 mt-1">
                        Used in {item.count} recipes
                      </div>
                    )}
                    <div className="text-xs text-gray-500 mt-1">
                      For: {item.meals.join(', ')}
                    </div>
                  </div>
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default GroceryList;
