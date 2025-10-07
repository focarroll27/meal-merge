function Landing({ onStartPlanning }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] px-4">
      <div className="max-w-3xl text-center space-y-8">
        {/* Hero Icon */}
        <div className="flex justify-center">
          <div className="bg-green-600 rounded-full p-6 shadow-lg">
            <svg 
              className="w-16 h-16 text-white" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 6v6m0 0v6m0-6h6m-6 0H6" 
              />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-5xl md:text-6xl font-bold text-green-dark leading-tight">
          Welcome to MealMerge
        </h1>

        {/* Description */}
        <p className="text-xl md:text-2xl text-gray-700 leading-relaxed">
          MealMerge helps busy professionals plan homemade meals that fit around their real-life schedules.
        </p>

        {/* CTA Button */}
        <div className="pt-4">
          <button
            onClick={onStartPlanning}
            className="px-8 py-4 bg-green-600 text-white text-lg font-semibold rounded-xl shadow-lg hover:bg-green-700 hover:shadow-xl transition-all duration-200 transform hover:scale-105"
          >
            Start Planning
          </button>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
          <div className="bg-cream rounded-xl p-6 shadow-sm">
            <div className="flex justify-center mb-3">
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" 
                />
              </svg>
            </div>
            <h3 className="font-semibold text-green-dark mb-2">Plan Your Week</h3>
            <p className="text-sm text-gray-600">
              Organize meals around your busy schedule
            </p>
          </div>

          <div className="bg-cream rounded-xl p-6 shadow-sm">
            <div className="flex justify-center mb-3">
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
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" 
                />
              </svg>
            </div>
            <h3 className="font-semibold text-green-dark mb-2">Discover Recipes</h3>
            <p className="text-sm text-gray-600">
              Find delicious homemade meal ideas
            </p>
          </div>

          <div className="bg-cream rounded-xl p-6 shadow-sm">
            <div className="flex justify-center mb-3">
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" 
                />
              </svg>
            </div>
            <h3 className="font-semibold text-green-dark mb-2">Grocery Lists</h3>
            <p className="text-sm text-gray-600">
              Automatically generate shopping lists
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Landing;
