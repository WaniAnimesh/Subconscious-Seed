import React, { useState } from 'react';
import { ChildProfile } from '../types';
import { Button, Input, Card, TextArea } from './UI';
import { User, Plus, X } from 'lucide-react';

interface ProfileManagerProps {
  profiles: ChildProfile[];
  onSelectProfile: (profile: ChildProfile) => void;
  onCreateProfile: (profile: ChildProfile) => void;
  onDeleteProfile: (id: string) => void;
}

export const ProfileManager: React.FC<ProfileManagerProps> = ({ profiles, onSelectProfile, onCreateProfile, onDeleteProfile }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newProfile, setNewProfile] = useState<Partial<ChildProfile>>({ name: '', age: 5, interests: '', fearsOrChallenges: '' });

  const handleCreate = () => {
    if (newProfile.name && newProfile.age) {
      onCreateProfile({
        id: crypto.randomUUID(),
        name: newProfile.name,
        age: newProfile.age,
        interests: newProfile.interests || '',
        fearsOrChallenges: newProfile.fearsOrChallenges || '',
      });
      setIsCreating(false);
      setNewProfile({ name: '', age: 5, interests: '', fearsOrChallenges: '' });
    }
  };

  if (isCreating) {
    return (
      <Card className="max-w-md mx-auto w-full animate-in fade-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-white">New Child Profile</h2>
          <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-white"><X size={20}/></button>
        </div>
        <div className="space-y-4">
          <Input 
            label="Name" 
            placeholder="e.g. Leo" 
            value={newProfile.name} 
            onChange={e => setNewProfile({...newProfile, name: e.target.value})}
          />
          <Input 
            label="Age" 
            type="number" 
            placeholder="5" 
            value={newProfile.age} 
            onChange={e => setNewProfile({...newProfile, age: parseInt(e.target.value)})}
          />
          <Input 
            label="Interests" 
            placeholder="e.g. Dinosaurs, Space, Drawing" 
            value={newProfile.interests} 
            onChange={e => setNewProfile({...newProfile, interests: e.target.value})}
          />
          <TextArea 
            label="Fears or Challenges (Optional)" 
            placeholder="e.g. Fear of the dark, shy meeting new people. (Used for 'Boon Reframing')" 
            value={newProfile.fearsOrChallenges} 
            onChange={e => setNewProfile({...newProfile, fearsOrChallenges: e.target.value})}
          />
          <Button onClick={handleCreate} disabled={!newProfile.name} className="w-full mt-4">
            Save Profile
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {profiles.map(profile => (
          <div 
            key={profile.id} 
            onClick={() => onSelectProfile(profile)}
            className="group relative bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700 hover:border-indigo-500/50 rounded-2xl p-6 cursor-pointer transition-all hover:shadow-lg hover:shadow-indigo-900/20"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                  {profile.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-100">{profile.name}</h3>
                  <p className="text-slate-400 text-sm">{profile.age} years old</p>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); onDeleteProfile(profile.id); }}
                className="text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-2"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        ))}
        
        <button 
          onClick={() => setIsCreating(true)}
          className="flex flex-col items-center justify-center gap-3 bg-slate-800/30 border border-dashed border-slate-600 rounded-2xl p-6 text-slate-400 hover:text-white hover:border-slate-400 hover:bg-slate-800/50 transition-all min-h-[120px]"
        >
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center">
            <Plus size={20} />
          </div>
          <span className="font-medium">Add Child</span>
        </button>
      </div>
    </div>
  );
};
