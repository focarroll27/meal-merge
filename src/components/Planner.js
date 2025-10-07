import { useState, useEffect } from 'react';
import AddEventModal from './AddEventModal';
import MealMergeLeftovers from './MealMergeLeftovers';

function Planner() {
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealTypes = ['Breakfast', 'Lunch', 'Dinner'];
  const mealTimeMap = {
    'Breakfast': 8,
    'Lunch': 12,
    'Dinner': 18
  };
  
  // Load events from local storage on initial render
  const [events, setEvents] = useState(() => {
    const savedEvents = localStorage.getItem('mealPlannerEvents');
    return savedEvents ? JSON.parse(savedEvents) : {};
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState({ day: '', mealType: '' });

  // Leftover assignments state
  const [leftoverAssignments, setLeftoverAssignments] = useState(() => {
    const saved = localStorage.getItem('mealmerge_leftover_assignments');
    return saved ? JSON.parse(saved) : {};
  });

  // Save leftover assignments to localStorage
  useEffect(() => {
    localStorage.setItem('mealmerge_leftover_assignments', JSON.stringify(leftoverAssignments));
  }, [leftoverAssignments]);
  
  // Load recipes from local storage
  const [recipes, setRecipes] = useState(() => {
    const savedRecipes = localStorage.getItem('mealMergeRecipes');
    return savedRecipes ? JSON.parse(savedRecipes) : [];
  });

  // Save events to local storage whenever they change
  useEffect(() => {
    localStorage.setItem('mealPlannerEvents', JSON.stringify(events));
  }, [events]);

  // Migration: Create leftover items for existing events with leftoverServings
  useEffect(() => {
    const migrationKey = 'mealmerge_leftovers_migration_done';
    const migrationDone = localStorage.getItem(migrationKey);
    
    if (!migrationDone) {
      const existingLeftovers = JSON.parse(localStorage.getItem('mealmerge_leftovers') || '[]');
      let leftoversUpdated = false;
      
      Object.entries(events).forEach(([key, eventData]) => {
        if (eventData.leftoverServings > 0) {
          const leftoverTitle = `${eventData.eventName} (leftover)`;
          
          // Check if leftover already exists
          const existingIndex = existingLeftovers.findIndex(
            l => l.title === leftoverTitle && l.sourceEvent === key
          );
          
          if (existingIndex < 0) {
            // Create new leftover
            const leftoverId = `leftover-${key}-${Date.now()}`;
            const newLeftover = {
              id: leftoverId,
              title: leftoverTitle,
              servingsAvailable: eventData.leftoverServings,
              notes: `From ${eventData.day} ${eventData.mealType}`,
              sourceEvent: key
            };
            existingLeftovers.unshift(newLeftover);
            leftoversUpdated = true;
          }
        }
      });
      
      if (leftoversUpdated) {
        localStorage.setItem('mealmerge_leftovers', JSON.stringify(existingLeftovers));
        window.dispatchEvent(new Event('storage'));
      }
      
      // Mark migration as done
      localStorage.setItem(migrationKey, 'true');
    }
  }, [events]);

  // Listen for recipe changes in localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      const savedRecipes = localStorage.getItem('mealMergeRecipes');
      if (savedRecipes) {
        setRecipes(JSON.parse(savedRecipes));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleAddEventClick = (day, mealType) => {
    setSelectedSlot({ day, mealType });
    setModalOpen(true);
  };

  const handleSaveEvent = (eventData) => {
    const key = `${eventData.day}-${eventData.mealType}`;
    setEvents((prev) => ({
      ...prev,
      [key]: eventData,
    }));
    
    // Automatically create leftover item if leftoverServings > 0
    if (eventData.leftoverServings > 0) {
      const leftoverId = `leftover-${eventData.day}-${eventData.mealType}-${Date.now()}`;
      const leftoverTitle = `${eventData.eventName} (leftover)`;
      
      // Get existing leftovers from localStorage
      const existingLeftovers = JSON.parse(localStorage.getItem('mealmerge_leftovers') || '[]');
      
      // Check if a leftover for this event already exists
      const existingIndex = existingLeftovers.findIndex(
        l => l.title === leftoverTitle && l.sourceEvent === key
      );
      
      if (existingIndex >= 0) {
        // Update existing leftover
        existingLeftovers[existingIndex] = {
          ...existingLeftovers[existingIndex],
          servingsAvailable: eventData.leftoverServings,
          sourceEvent: key
        };
      } else {
        // Add new leftover
        const newLeftover = {
          id: leftoverId,
          title: leftoverTitle,
          servingsAvailable: eventData.leftoverServings,
          notes: `From ${eventData.day} ${eventData.mealType}`,
          sourceEvent: key
        };
        existingLeftovers.unshift(newLeftover);
      }
      
      // Save back to localStorage
      localStorage.setItem('mealmerge_leftovers', JSON.stringify(existingLeftovers));
      
      // Trigger a storage event to update the MealMergeLeftovers component
      window.dispatchEvent(new Event('storage'));
    }
  };

  const handleDeleteEvent = (day, mealType) => {
    const key = `${day}-${mealType}`;
    
    // Remove the event
    setEvents((prev) => {
      const newEvents = { ...prev };
      delete newEvents[key];
      return newEvents;
    });
    
    // Remove any leftover assignment
    handleRemoveLeftover(day, mealType);
    
    // Remove automatically created leftover item from leftovers box
    const existingLeftovers = JSON.parse(localStorage.getItem('mealmerge_leftovers') || '[]');
    const updatedLeftovers = existingLeftovers.filter(l => l.sourceEvent !== key);
    localStorage.setItem('mealmerge_leftovers', JSON.stringify(updatedLeftovers));
    window.dispatchEvent(new Event('storage'));
  };

  // Handle leftover drag and drop
  const handleDropLeftover = (e, day, mealType) => {
    e.preventDefault();
    const leftoverId = e.dataTransfer.getData('leftoverId');
    const leftoverTitle = e.dataTransfer.getData('leftoverTitle');
    if (!leftoverId) return;

    const key = `${day}-${mealType}`;
    setLeftoverAssignments(prev => ({
      ...prev,
      [key]: {
        leftoverId,
        leftoverTitle: leftoverTitle || leftoverId,
        servingsUsed: 1,
        day,
        mealType
      }
    }));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleRemoveLeftover = (day, mealType) => {
    const key = `${day}-${mealType}`;
    setLeftoverAssignments(prev => {
      const newAssignments = { ...prev };
      delete newAssignments[key];
      return newAssignments;
    });
  };

  const getLeftoverAssignment = (day, mealType) => {
    const key = `${day}-${mealType}`;
    return leftoverAssignments[key];
  };

  const updateLeftoverServings = (day, mealType, delta) => {
    const key = `${day}-${mealType}`;
    setLeftoverAssignments(prev => {
      const assignment = prev[key];
      if (!assignment) return prev;
      
      const newServings = Math.max(1, assignment.servingsUsed + delta);
      return {
        ...prev,
        [key]: {
          ...assignment,
          servingsUsed: newServings
        }
      };
    });
  };

  const getEvent = (day, mealType) => {
    const key = `${day}-${mealType}`;
    return events[key];
  };

  // Helper function to format time in 12-hour format
  const formatTime = (hour) => {
    if (hour === 0) return '12am';
    if (hour < 12) return `${hour}am`;
    if (hour === 12) return '12pm';
    return `${hour - 12}pm`;
  };

  // Calculate prep reminders for all events
  const getPrepReminders = () => {
    const reminders = [];
    
    Object.values(events).forEach(event => {
      if (!event.recipeId) return;
      
      const recipe = recipes.find(r => r.id.toString() === event.recipeId.toString());
      if (!recipe || !recipe.prepSteps || recipe.prepSteps.length === 0) return;
      
      const dayIndex = daysOfWeek.indexOf(event.day);
      const mealHour = mealTimeMap[event.mealType];
      
      recipe.prepSteps.forEach(step => {
        // Support both old format (hoursBeforeMeal) and new format (min/max)
        const minHours = step.minHoursBeforeMeal || step.hoursBeforeMeal || 1;
        const maxHours = step.maxHoursBeforeMeal || step.hoursBeforeMeal || 1;
        
        // Calculate the time window based on max hours (earliest time)
        let prepDayIndexMax = dayIndex;
        let prepHourMax = mealHour - maxHours;
        
        // Handle day rollover for max hours
        while (prepHourMax < 0) {
          prepHourMax += 24;
          prepDayIndexMax = (prepDayIndexMax - 1 + 7) % 7;
        }
        
        // Calculate the time window based on min hours (latest time)
        let prepDayIndexMin = dayIndex;
        let prepHourMin = mealHour - minHours;
        
        // Handle day rollover for min hours
        while (prepHourMin < 0) {
          prepHourMin += 24;
          prepDayIndexMin = (prepDayIndexMin - 1 + 7) % 7;
        }
        
        const prepDay = daysOfWeek[prepDayIndexMax];
        let prepMealType;
        
        // Determine which meal slot to show the reminder in based on the earliest time
        if (prepHourMax < 10) {
          prepMealType = 'Breakfast';
        } else if (prepHourMax < 15) {
          prepMealType = 'Lunch';
        } else {
          prepMealType = 'Dinner';
        }
        
        // Format the time window
        let timeWindow;
        if (prepDayIndexMax === prepDayIndexMin) {
          // Same day
          if (minHours === maxHours) {
            timeWindow = `at ${formatTime(prepHourMax)}`;
          } else {
            timeWindow = `between ${formatTime(prepHourMax)} and ${formatTime(prepHourMin)}`;
          }
        } else {
          // Different days
          timeWindow = `between ${daysOfWeek[prepDayIndexMax]} ${formatTime(prepHourMax)} and ${daysOfWeek[prepDayIndexMin]} ${formatTime(prepHourMin)}`;
        }
        
        reminders.push({
          prepDay,
          prepMealType,
          description: step.description,
          minHours,
          maxHours,
          timeWindow,
          forMeal: `${event.day} ${event.mealType}`,
          recipeName: recipe.name
        });
      });
    });
    
    return reminders;
  };

  const getRemindersForSlot = (day, mealType) => {
    const allReminders = getPrepReminders();
    return allReminders.filter(r => r.prepDay === day && r.prepMealType === mealType);
  };


  return (
    <div className="w-full flex flex-col gap-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-green-dark">Weekly Meal Planner</h2>
        <p className="text-gray-700 mt-2">Plan your meals for the week ahead</p>
      </div>

      {/* Prep Reminders Summary */}
      {getPrepReminders().length > 0 && (
        <div className="mb-6 bg-orange-50 border-2 border-orange-200 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">⏰</span>
            <h3 className="text-lg font-bold text-orange-800">Prep Reminders</h3>
          </div>
          <div className="space-y-2">
            {getPrepReminders().map((reminder, idx) => (
              <div key={idx} className="bg-white p-3 rounded-xl border border-orange-200">
                <div className="flex items-start gap-2">
                  <span className="text-orange-600 font-semibold text-sm">
                    {reminder.prepDay}:
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">
                      <span className="font-semibold">{reminder.description}</span> {reminder.timeWindow}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      For {reminder.recipeName} ({reminder.forMeal})
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="bg-cream rounded-2xl shadow-lg overflow-hidden border-2 border-green-soft">
        {/* Header Row - Days of Week */}
        <div className="grid grid-cols-7 bg-gradient-to-r from-green-600 to-green-500">
          {daysOfWeek.map((day) => (
            <div
              key={day}
              className="px-4 py-4 text-center border-r border-green-400 last:border-r-0"
            >
              <h3 className="text-white font-semibold text-sm sm:text-base">
                {day}
              </h3>
            </div>
          ))}
        </div>

        {/* Meal Rows */}
        {mealTypes.map((mealType, mealIndex) => (
          <div key={mealType} className="grid grid-cols-7">
            {daysOfWeek.map((day, dayIndex) => (
              <div
                key={`${day}-${mealType}`}
                className={`border-r border-b border-green-soft last:border-r-0 p-3 min-h-[120px] ${
                  mealIndex === mealTypes.length - 1 ? 'last:border-b-0' : ''
                } hover:bg-pastel-green-light transition-colors`}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDropLeftover(e, day, mealType)}
              >
                {/* Meal Type Label (only show on first column) */}
                {dayIndex === 0 && (
                  <div className="text-xs font-semibold text-green-dark uppercase tracking-wide mb-2">
                    {mealType}
                  </div>
                )}

                {/* Meal Content Area */}
                <div className="flex flex-col h-full">
                  {(() => {
                    const event = getEvent(day, mealType);
                    const reminders = getRemindersForSlot(day, mealType);
                    const leftoverAssignment = getLeftoverAssignment(day, mealType);
                    
                    if (event) {
                      // Calculate recipe multiplier
                      const recipe = event.recipeId ? recipes.find(r => r.id.toString() === event.recipeId.toString()) : null;
                      const totalServingsNeeded = event.numberOfPeople + (event.leftoverServings || 0);
                      let recipeMultiplier = 1;
                      if (recipe && recipe.servings) {
                        recipeMultiplier = Math.ceil(totalServingsNeeded / recipe.servings);
                      }
                      
                      // Display event
                      return (
                        <div className="flex flex-col h-full">
                          <div className="flex-1 mb-2">
                            {/* Leftover Assignment Display */}
                            {leftoverAssignment && (
                              <div className="mb-2 pb-2 border-b border-orange-200">
                                <div className="bg-orange-50 p-2 rounded-lg">
                                  <div className="flex items-center justify-between mb-1">
                                    <div className="text-xs font-semibold text-orange-700 flex items-center gap-1">
                                      <span>🥡</span>
                                      Leftover
                                    </div>
                                    <button
                                      onClick={() => handleRemoveLeftover(day, mealType)}
                                      className="text-red-500 hover:text-red-700 text-xs"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  <div className="text-xs text-gray-700 mb-1 font-medium">
                                    {leftoverAssignment.leftoverTitle || leftoverAssignment.leftoverId}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => updateLeftoverServings(day, mealType, -1)}
                                      className="px-1.5 py-0.5 bg-white rounded text-xs hover:bg-gray-100"
                                    >
                                      −
                                    </button>
                                    <span className="text-xs font-semibold">
                                      {leftoverAssignment.servingsUsed} servings
                                    </span>
                                    <button
                                      onClick={() => updateLeftoverServings(day, mealType, 1)}
                                      className="px-1.5 py-0.5 bg-white rounded text-xs hover:bg-gray-100"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                            <div className="text-xs font-semibold text-green-600 mb-1">
                              {event.eventType}
                            </div>
                            <div className="text-sm font-medium text-green-dark mb-1 line-clamp-2">
                              {event.eventName}
                            </div>
                            <div className="text-xs text-gray-700 space-y-0.5">
                              <div>👥 {event.numberOfPeople} {event.numberOfPeople === 1 ? 'person' : 'people'}</div>
                              {event.leftoverServings > 0 && (
                                <div>🥡 {event.leftoverServings} leftover {event.leftoverServings === 1 ? 'serving' : 'servings'}</div>
                              )}
                              {recipe && recipe.servings && (
                                <div className="mt-1 pt-1 border-t border-green-200">
                                  <div className="font-semibold text-green-700">
                                    📊 Make {recipeMultiplier}x recipe
                                  </div>
                                  <div className="text-[10px] text-gray-600">
                                    ({recipeMultiplier * recipe.servings} servings total)
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            {/* Prep reminders for this slot */}
                            {reminders.length > 0 && (
                              <div className="mt-2 pt-2 border-t border-orange-200">
                                {reminders.map((reminder, idx) => (
                                  <div key={idx} className="bg-orange-100 px-2 py-1 rounded text-xs mb-1">
                                    <div className="flex items-start gap-1">
                                      <span className="text-orange-600">⏰</span>
                                      <div className="flex-1">
                                        <div className="text-orange-800 font-medium">{reminder.description}</div>
                                        <div className="text-orange-700 text-[10px] mt-0.5">{reminder.timeWindow}</div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => handleDeleteEvent(day, mealType)}
                            className="w-full px-2 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      );
                    } else if (reminders.length > 0 || leftoverAssignment) {
                      // Show reminders or leftover even if no event in this slot
                      return (
                        <div className="flex flex-col h-full">
                          <div className="flex-1 mb-2">
                            {/* Leftover Assignment Display */}
                            {leftoverAssignment && (
                              <div className="mb-2">
                                <div className="bg-orange-50 p-2 rounded-lg">
                                  <div className="flex items-center justify-between mb-1">
                                    <div className="text-xs font-semibold text-orange-700 flex items-center gap-1">
                                      <span>🥡</span>
                                      Leftover
                                    </div>
                                    <button
                                      onClick={() => handleRemoveLeftover(day, mealType)}
                                      className="text-red-500 hover:text-red-700 text-xs"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  <div className="text-xs text-gray-700 mb-1 font-medium">
                                    {leftoverAssignment.leftoverTitle || leftoverAssignment.leftoverId}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      onClick={() => updateLeftoverServings(day, mealType, -1)}
                                      className="px-1.5 py-0.5 bg-white rounded text-xs hover:bg-gray-100"
                                    >
                                      −
                                    </button>
                                    <span className="text-xs font-semibold">
                                      {leftoverAssignment.servingsUsed} servings
                                    </span>
                                    <button
                                      onClick={() => updateLeftoverServings(day, mealType, 1)}
                                      className="px-1.5 py-0.5 bg-white rounded text-xs hover:bg-gray-100"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </div>
                            )}
                            {reminders.length > 0 && (
                              <div>
                                <div className="text-xs font-semibold text-orange-600 mb-2">Prep Reminders:</div>
                                {reminders.map((reminder, idx) => (
                              <div key={idx} className="bg-orange-100 px-2 py-1 rounded text-xs mb-1">
                                <div className="flex items-start gap-1">
                                  <span className="text-orange-600">⏰</span>
                                  <div className="flex-1">
                                    <div className="text-orange-800 font-medium">{reminder.description}</div>
                                    <div className="text-orange-700 text-[10px] mt-0.5">{reminder.timeWindow}</div>
                                    <div className="text-orange-700 text-[10px] mt-0.5">For {reminder.forMeal}</div>
                                  </div>
                                </div>
                              </div>
                                ))}
                              </div>
                            )}
                          </div>
                          <button
                            className="w-full px-3 py-2 text-sm font-medium text-green-600 bg-pastel-green rounded-xl hover:bg-green-600 hover:text-white transition-all duration-200 flex items-center justify-center space-x-1"
                            onClick={() => handleAddEventClick(day, mealType)}
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                              />
                            </svg>
                            <span className="hidden sm:inline">Add Event</span>
                            <span className="sm:hidden">+</span>
                          </button>
                        </div>
                      );
                    } else {
                      // Empty state - Add Event Button
                      return (
                        <div className="flex items-center justify-center h-full">
                          <button
                            className="w-full px-3 py-2 text-sm font-medium text-green-600 bg-pastel-green rounded-xl hover:bg-green-600 hover:text-white transition-all duration-200 flex items-center justify-center space-x-1"
                            onClick={() => handleAddEventClick(day, mealType)}
                          >
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4v16m8-8H4"
                              />
                            </svg>
                            <span className="hidden sm:inline">Add Event</span>
                            <span className="sm:hidden">+</span>
                          </button>
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Add Event Modal */}
      <AddEventModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveEvent}
        day={selectedSlot.day}
        mealType={selectedSlot.mealType}
        recipes={recipes}
      />

      {/* Bottom Section: Leftovers */}
      <MealMergeLeftovers leftoverAssignments={leftoverAssignments} />
    </div>
  );
}

export default Planner;
