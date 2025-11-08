import React, { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Tile, OnboardingData } from './types';
import { useAuth } from './contexts/AuthContext';
import userProfileService from './services/userProfileService';
import Spinner from './components/common/Spinner';
import Layout from './components/layout/Layout';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const ExploreBoardsPage = lazy(() => import('./pages/ExploreBoardsPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const BoardPage = lazy(() => import('./pages/BoardPage'));
const BoardsListPage = lazy(() => import('./pages/BoardsListPage'));
const BoardBuilderPage = lazy(() => import('./pages/BoardBuilderPage'));
const IconGenerationPage = lazy(() => import('./pages/IconGenerationPage'));
const IconLibraryPage = lazy(() => import('./pages/IconLibraryPage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const TemplateSelectionPage = lazy(() => import('./pages/TemplateSelectionPage'));
const CommunityPage = lazy(() => import('./pages/CommunityPage'));
const PublicBoardPreviewPage = lazy(() => import('./pages/PublicBoardPreviewPage'));

const ProtectedRoute: React.FC = () => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div className="h-screen flex items-center justify-center"><Spinner /></div>;
    }

    return user ? <Outlet /> : <Navigate to="/auth" />;
};


const App: React.FC = () => {
    const { user, loading: authLoading, profileStatus, profileLoading, refreshProfileStatus } = useAuth();
    const hasCompletedOnboarding = profileStatus?.hasCompletedOnboarding ?? false;

    useEffect(() => {
        if (user) {
            refreshProfileStatus();
        }
    }, [user, refreshProfileStatus]);
    
    const handleOnboardingComplete = async (data: OnboardingData) => {
        try {
            await userProfileService.createUserProfile(data);
        } catch (error: any) {
            if (error?.status === 409) {
                await userProfileService.updateUserProfile({ ...data, hasCompletedOnboarding: true });
            } else {
                console.error("Failed to create profile:", error);
            }
        } finally {
            await refreshProfileStatus();
        }
    };

    const handleTileAdded = (newTile: Tile) => {
        // This function is now passed to IconGenerationPage, but the state update
        // should ideally trigger a refresh of the icon library, not the main app tiles.
        // For now, we'll keep it simple, but this could be improved with more granular state management.
        console.log("New tile added, re-fetch icon library where needed.", newTile);
    };
    
    const isLoading = authLoading || (user && profileLoading);
    
    // Determine the default authenticated route
    const defaultAuthRoute = hasCompletedOnboarding ? "/boards" : "/onboarding";

    if (isLoading) {
        return <main className="min-h-screen flex items-center justify-center"><Spinner /></main>;
    }

    return (
        <main className="min-h-screen bg-slate-50">
            <Suspense fallback={<main className="min-h-screen flex items-center justify-center"><Spinner /></main>}>
                <Routes>
                    {/* Public Routes - No Authentication Required */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/explore" element={<ExploreBoardsPage />} />
                    <Route path="/public/board/:boardId" element={<PublicBoardPreviewPage />} />
                    <Route path="/auth" element={!user ? <AuthPage /> : <Navigate to={defaultAuthRoute} />} />
                    
                    {/* Protected Routes - Authentication Required */}
                    <Route element={<ProtectedRoute />}>
                        <Route 
                            path="/onboarding" 
                            element={!hasCompletedOnboarding ? <OnboardingPage onComplete={handleOnboardingComplete} /> : <Navigate to="/boards" />} 
                        />
                        
                        <Route element={<Layout />}>
                            <Route 
                                path="/boards" 
                                element={hasCompletedOnboarding ? <BoardsListPage /> : <Navigate to="/onboarding" />} 
                            />
                            <Route 
                                path="/board/:boardId" 
                                element={hasCompletedOnboarding ? <BoardPage /> : <Navigate to="/onboarding" />} 
                            />
                             <Route 
                                path="/boards/new" 
                                element={hasCompletedOnboarding ? <TemplateSelectionPage /> : <Navigate to="/onboarding" />} 
                            />
                             <Route 
                                path="/boards/build" 
                                element={hasCompletedOnboarding ? <BoardBuilderPage /> : <Navigate to="/onboarding" />} 
                            />
                             <Route 
                                path="/boards/:boardId/edit" 
                                element={hasCompletedOnboarding ? <BoardBuilderPage /> : <Navigate to="/onboarding" />} 
                            />
                            <Route 
                                path="/generate-icon" 
                                element={hasCompletedOnboarding ? <IconGenerationPage onTileAdded={handleTileAdded} /> : <Navigate to="/onboarding" />}
                            />
                             <Route
                                path="/icon-library"
                                element={hasCompletedOnboarding ? <IconLibraryPage /> : <Navigate to="/onboarding" />}
                            />
                             <Route
                                path="/community"
                                element={hasCompletedOnboarding ? <CommunityPage /> : <Navigate to="/onboarding" />}
                            />
                        </Route>
                    </Route>
                    
                    {/* Catch-all route */}
                    <Route 
                        path="*" 
                        element={<Navigate to={user ? defaultAuthRoute : "/"} />} 
                    />
                </Routes>
            </Suspense>
        </main>
    );
};

export default App;