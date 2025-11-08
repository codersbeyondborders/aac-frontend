import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600">Smart AAC Board</h1>
          <div className="flex gap-3">
            <Button 
              variant="secondary" 
              size="medium"
              onClick={() => navigate('/auth')}
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main Heading */}
          <h2 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Communication for{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
              Everyone
            </span>
          </h2>

          {/* Subheading */}
          <p className="text-xl md:text-2xl text-gray-600 mb-4 max-w-2xl mx-auto">
            Create and use personalized AAC boards with AI-powered icons. 
            <br />
            <span className="text-lg text-gray-500">
              Free, accessible, and culturally-aware communication tools.
            </span>
          </p>


          {/* Call to Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-12">
            <Button 
              variant="primary" 
              size="large"
              onClick={() => navigate('/explore')}
              className="w-full sm:w-auto"
            >
              Explore Boards
            </Button>
            <Button 
              variant="secondary" 
              size="large"
              onClick={() => navigate('/auth')}
              className="w-full sm:w-auto"
            >
             Get Started
            </Button>
          </div>

          {/* Additional Info */}
          <p className="text-sm text-gray-500 mt-8">
            No account needed to explore public boards,  
            <button 
              onClick={() => navigate('/auth')}
              className="text-indigo-600 hover:text-indigo-700 underline ml-1"
            >
              Sign up
            </button>
            {' '}to create your own
          </p>
        </div>

        
      </main>

      {/* Styles for floating animation */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;

