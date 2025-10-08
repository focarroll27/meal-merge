function Navbar({ activeTab, setActiveTab }) {

  const navLinks = [
    { id: 'planner', label: 'Planner' },
    { id: 'recipes', label: 'Recipes' },
    { id: 'grocery-list', label: 'Grocery List' },
    { id: 'future-directions', label: 'Future Directions' },
  ];

  return (
    <nav className="bg-cream shadow-sm border-b-2 border-green-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo with Merge Icon */}
          <button 
            onClick={() => setActiveTab('landing')}
            className="flex-shrink-0 flex items-center space-x-2 hover:opacity-80 transition-opacity"
          >
            <svg 
              className="w-8 h-8 text-green-primary" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" 
              />
            </svg>
            <h1 className="text-2xl font-bold text-green-dark">
              MealMerge
            </h1>
          </button>

          {/* Navigation Links */}
          <div className="hidden md:flex space-x-4">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => setActiveTab(link.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  activeTab === link.id
                    ? 'text-white bg-green-600 shadow-md'
                    : 'text-green-dark hover:bg-pastel-green-light hover:text-green-dark'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-xl text-green-dark hover:bg-pastel-green-light focus:outline-none focus:ring-2 focus:ring-inset focus:ring-green-500"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {/* Hamburger icon */}
              <svg
                className="block h-6 w-6"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu - hidden by default */}
      <div className="md:hidden hidden">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-cream">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`block w-full text-left px-3 py-2 rounded-xl text-base font-semibold ${
                activeTab === link.id
                  ? 'text-white bg-green-600'
                  : 'text-green-dark hover:bg-pastel-green-light'
              }`}
            >
              {link.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
