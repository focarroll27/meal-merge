import { useState } from 'react';
import Navbar from './components/Navbar';
import Landing from './components/Landing';
import Planner from './components/Planner';
import Recipes from './components/Recipes';
import GroceryList from './components/GroceryList';
import FutureDirections from './components/FutureDirections';

function App() {
  const [activeTab, setActiveTab] = useState('landing');

  const renderContent = () => {
    switch (activeTab) {
      case 'landing':
        return <Landing onStartPlanning={() => setActiveTab('planner')} />;
      case 'planner':
        return <Planner />;
      case 'recipes':
        return <Recipes />;
      case 'grocery-list':
        return <GroceryList />;
      case 'future-directions':
        return <FutureDirections />;
      default:
        return <Landing onStartPlanning={() => setActiveTab('planner')} />;
    }
  };

  return (
    <div className="min-h-screen bg-pastel-green-light">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
