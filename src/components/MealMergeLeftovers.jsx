import React, { useEffect, useState } from "react";

/**
 * MealMerge Leftovers Component
 * - Tailwind CSS assumed to be available.
 * - Persisted to localStorage key: mealmerge_leftovers
 */

const readLS = (k, fallback) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : fallback;
  } catch (e) {
    return fallback;
  }
};
const writeLS = (k, v) => localStorage.setItem(k, JSON.stringify(v));

/* Seed data (only used if nothing exists in localStorage) */
const seedLeftovers = [
  {
    id: "left-1",
    title: "Roasted Chicken (leftover)",
    servingsAvailable: 3,
    notes: "Already carved. Good 2 days",
  },
  {
    id: "left-2",
    title: "Bolognese Sauce",
    servingsAvailable: 4,
    notes: "Freezes well; best 1 day in fridge",
  },
  {
    id: "left-3",
    title: "Quinoa Salad",
    servingsAvailable: 2,
    notes: "Light and fresh",
  },
];

export default function MealMergeLeftovers({ onDragStart, onAssignLeftover, leftoverAssignments = {} }) {
  const [leftovers, setLeftovers] = useState(() =>
    readLS("mealmerge_leftovers", seedLeftovers)
  );


  useEffect(() => writeLS("mealmerge_leftovers", leftovers), [leftovers]);

  // Listen for storage changes to update leftovers when they're automatically created
  useEffect(() => {
    const handleStorageChange = () => {
      const updatedLeftovers = readLS("mealmerge_leftovers", seedLeftovers);
      setLeftovers(updatedLeftovers);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);


  /* Delete leftover */
  const deleteLeftover = (id) => {
    setLeftovers((l) => l.filter(item => item.id !== id));
  };

  /* Calculate total servings used in planner for a specific leftover */
  const getServingsUsedInPlanner = (leftoverId) => {
    return Object.values(leftoverAssignments).reduce((total, assignment) => {
      if (assignment.leftoverId === leftoverId) {
        return total + (assignment.servingsUsed || 0);
      }
      return total;
    }, 0);
  };

  /* Calculate remaining servings */
  const getRemainingServings = (leftover) => {
    const usedInPlanner = getServingsUsedInPlanner(leftover.id);
    return Math.max(0, leftover.servingsAvailable - usedInPlanner);
  };

  /* Update leftover servings */
  const updateServings = (id, delta) => {
    setLeftovers((l) => 
      l.map(item => 
        item.id === id 
          ? { ...item, servingsAvailable: Math.max(0, item.servingsAvailable + delta) }
          : item
      )
    );
  };

  const handleDragStart = (e, leftoverId, leftoverTitle) => {
    e.dataTransfer.setData("leftoverId", leftoverId);
    e.dataTransfer.setData("leftoverTitle", leftoverTitle);
    e.dataTransfer.effectAllowed = "copy";
    if (onDragStart) onDragStart(leftoverId);
  };

  return (
    <div className="w-80 flex-shrink-0">
      <div className="bg-white rounded-2xl shadow-lg border-2 border-orange-300 p-6 sticky top-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-orange-700 flex items-center gap-2">
            <span className="text-2xl">🥡</span>
            Leftovers
          </h3>
        </div>
        
        <div className="text-xs text-gray-600 mb-4 bg-orange-50 p-2 rounded-lg">
          💡 Drag leftovers to meal slots in the planner
        </div>

        {/* Leftovers List */}
        <div className="space-y-3 mb-6 max-h-[300px] overflow-y-auto">
          {leftovers.length === 0 ? (
            <div className="text-sm text-gray-500 text-center py-4">
              No leftovers yet. Add one below!
            </div>
          ) : (
            leftovers.map((l) => (
              <div
                key={l.id}
                draggable
                onDragStart={(e) => handleDragStart(e, l.id, l.title)}
                className="p-3 bg-orange-50 rounded-xl border-2 border-orange-200 hover:border-orange-400 transition-all cursor-grab active:cursor-grabbing hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-orange-900 text-sm truncate">
                      {l.title}
                    </div>
                    {l.notes && (
                      <div className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {l.notes}
                      </div>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        className="px-1.5 py-0.5 bg-white rounded text-xs hover:bg-gray-100"
                        onClick={() => updateServings(l.id, -1)}
                        disabled={l.servingsAvailable === 0}
                      >
                        −
                      </button>
                      <span className="text-sm font-bold text-orange-700">
                        {getRemainingServings(l)}
                      </span>
                      <button
                        className="px-1.5 py-0.5 bg-white rounded text-xs hover:bg-gray-100"
                        onClick={() => updateServings(l.id, 1)}
                      >
                        +
                      </button>
                      <span className="text-xs text-gray-600">left</span>
                    </div>
                    {getServingsUsedInPlanner(l.id) > 0 && (
                      <div className="text-xs text-gray-500 mt-1">
                        ({l.servingsAvailable} total, {getServingsUsedInPlanner(l.id)} used)
                      </div>
                    )}
                  </div>
                  <button
                    className="text-red-500 hover:text-red-700 text-xs p-1"
                    onClick={() => deleteLeftover(l.id)}
                    title="Delete leftover"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
