
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import authService from '../../services/authService';
import { Button } from '../common/Button';

const NavIcon: React.FC<{ path: string }> = ({ path }) => (
    <svg aria-hidden="true" className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={path}></path>
    </svg>
);

const Sidebar: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleSignOut = async () => {
        try {
            await authService.signOut();
            navigate('/auth');
        } catch (error) {
            console.error("Failed to sign out", error);
        }
    };

    const navLinkClasses = "flex items-center px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-700 hover:text-white transition-colors";
    const activeNavLinkClasses = "bg-blue-600 text-white";

    return (
        <aside className="w-64 bg-gradient-to-b from-gray-800 to-gray-900 text-white flex flex-col flex-shrink-0">
            <div className="h-20 flex items-center justify-center px-4 border-b border-gray-700">
                <h1 className="text-2xl font-bold text-white">Smart AAC</h1>
            </div>
            <nav className="flex-grow p-4 space-y-2">
                <NavLink to="/boards" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                    <NavIcon path="M4 6h16M4 12h16M4 18h16" />
                    <span>My Boards</span>
                </NavLink>
                <NavLink to="/community" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                    <NavIcon path="M17 20h5v-2h-5v2zm-2-4H5v2h10v-2zm5-4H5v2h15v-2zM5 8h5V6H5v2zm15 0v-2h-5v2h5z" />
                    <span>Community</span>
                </NavLink>
                <NavLink to="/generate-icon" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                    <NavIcon path="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    <span>Generate Icon</span>
                </NavLink>
                <NavLink to="/icon-library" className={({ isActive }) => `${navLinkClasses} ${isActive ? activeNavLinkClasses : ''}`}>
                    <NavIcon path="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4l2 3h6a2 2 0 012 2v8a4 4 0 01-4 4H7z" />
                    <span>Icon Library</span>
                </NavLink>
            </nav>
            <div className="p-4 border-t border-gray-700">
                <div className="text-center mb-4">
                    <p className="font-semibold">{user?.displayName || user?.email}</p>
                    <p className="text-sm text-gray-400">Welcome back!</p>
                </div>
                <Button onClick={handleSignOut} variant="secondary" size="medium" className="w-full">
                    Sign Out
                </Button>
            </div>
        </aside>
    );
};

export default Sidebar;