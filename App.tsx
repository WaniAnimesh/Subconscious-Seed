import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { ProfileManager } from './components/ProfileManager';
import { StoryGenerator } from './components/StoryGenerator';
import { StoryPlayer } from './components/StoryPlayer';
import { useLocalStorage } from './hooks/useLocalStorage';
import { getStoriesFromDB, saveStoryToDB } from './utils/db';
import { AppView, ChildProfile, GeneratedStory } from './types';
import { Card, Button } from './components/UI';
import { Play } from 'lucide-react';

const App: React.FC = () => {
  const [profiles, setProfiles] = useLocalStorage<ChildProfile[]>('seed_profiles', []);
  const [currentProfile, setCurrentProfile] = useState<ChildProfile | null>(null);
  const [stories, setStories] = useState<GeneratedStory[]>([]);
  const [currentStory, setCurrentStory] = useState<GeneratedStory | null>(null);
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);

  // Load stories from IndexedDB on mount
  useEffect(() => {
    getStoriesFromDB().then(loadedStories => {
      // Sort by newest first
      setStories(loadedStories.sort((a, b) => b.createdAt - a.createdAt));
    }).catch(err => console.error("Failed to load stories", err));
  }, []);

  const handleSelectProfile = (profile: ChildProfile) => {
    setCurrentProfile(profile);
    setView(AppView.CREATE_STORY); // Or dashboard specific to child
  };

  const handleCreateProfile = (profile: ChildProfile) => {
    setProfiles([...profiles, profile]);
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles(profiles.filter(p => p.id !== id));
    if (currentProfile?.id === id) {
      setCurrentProfile(null);
      setView(AppView.DASHBOARD);
    }
  };

  const handleStoryComplete = async (story: GeneratedStory) => {
    try {
      await saveStoryToDB(story);
      setStories([story, ...stories]);
      setCurrentStory(story);
      setView(AppView.PLAYER);
    } catch (error) {
      console.error("Failed to save story", error);
      // Still show the player even if save fails
      setCurrentStory(story);
      setView(AppView.PLAYER);
    }
  };

  // Render Logic
  
  if (view === AppView.PLAYER && currentStory) {
    return <StoryPlayer story={currentStory} onClose={() => setView(AppView.DASHBOARD)} />;
  }

  return (
    <Layout>
      {view === AppView.DASHBOARD && (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="text-center space-y-2 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white">Whose subconscious are we nurturing tonight?</h2>
            <p className="text-slate-400">Select a child to begin the bedtime ritual.</p>
          </div>
          
          <ProfileManager 
            profiles={profiles}
            onSelectProfile={handleSelectProfile}
            onCreateProfile={handleCreateProfile}
            onDeleteProfile={handleDeleteProfile}
          />

          {stories.length > 0 && (
             <div className="mt-16 pt-8 border-t border-slate-800">
                <h3 className="text-xl font-bold text-slate-200 mb-6">Recent Journeys</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {stories.map(story => (
                    <Card key={story.id} className="hover:bg-slate-800/70 transition-colors group">
                       <h4 className="font-bold text-white mb-2 truncate">{story.title}</h4>
                       <p className="text-xs text-indigo-400 mb-4 italic">"{story.autosuggestionPhrase}"</p>
                       <div className="text-slate-500 text-xs mb-4">
                         {new Date(story.createdAt).toLocaleDateString()}
                       </div>
                       <Button 
                         variant="secondary" 
                         className="w-full text-sm py-2"
                         onClick={() => {
                           setCurrentStory(story);
                           setView(AppView.PLAYER);
                         }}
                       >
                         <Play size={14} /> Replay Experience
                       </Button>
                    </Card>
                  ))}
                </div>
             </div>
          )}
        </div>
      )}

      {view === AppView.CREATE_STORY && currentProfile && (
        <StoryGenerator 
          profile={currentProfile}
          onBack={() => {
            setCurrentProfile(null);
            setView(AppView.DASHBOARD);
          }}
          onComplete={handleStoryComplete}
        />
      )}
    </Layout>
  );
};

export default App;