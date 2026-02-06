import React, { useState } from 'react';
import { AppView, ChildProfile, GeneratedStory, StoryChapter, WizardStep } from '../types';
import { generateStoryText, generateIllustration, generateNarrationBase64 } from '../services/geminiService';
import { Button, Input, Card, TextArea, LoadingSpinner } from './UI';
import { Wand2, Sparkles, BookOpen, PlayCircle, ArrowLeft } from 'lucide-react';

interface StoryGeneratorProps {
  profile: ChildProfile;
  onBack: () => void;
  onComplete: (story: GeneratedStory) => void;
}

export const StoryGenerator: React.FC<StoryGeneratorProps> = ({ profile, onBack, onComplete }) => {
  const [step, setStep] = useState<WizardStep>(WizardStep.INPUT);
  const [chiefAim, setChiefAim] = useState('');
  const [generatedStory, setGeneratedStory] = useState<GeneratedStory | null>(null);
  const [progress, setProgress] = useState('');

  const handleGenerateText = async () => {
    if (!chiefAim) return;
    setStep(WizardStep.GENERATING_TEXT);
    try {
      const { title, autosuggestionPhrase, chapters } = await generateStoryText(profile, chiefAim);
      const newStory: GeneratedStory = {
        id: crypto.randomUUID(),
        title,
        autosuggestionPhrase,
        chapters, // contains text and imagePrompts
        createdAt: Date.now()
      };
      setGeneratedStory(newStory);
      setStep(WizardStep.REVIEW);
    } catch (error) {
      console.error(error);
      alert("Failed to generate story. Please try again.");
      setStep(WizardStep.INPUT);
    }
  };

  const handleGenerateMedia = async () => {
    if (!generatedStory) return;
    setStep(WizardStep.GENERATING_MEDIA);
    
    try {
      const updatedChapters: StoryChapter[] = [];
      const total = generatedStory.chapters.length;

      // Process chapters sequentially to avoid rate limits and allow progress tracking
      for (let i = 0; i < total; i++) {
        const chapter = generatedStory.chapters[i];
        setProgress(`Generating magic for Chapter ${i + 1} of ${total}...`);
        
        // 1. Generate Image
        // Use the prompt from the text generation step
        const imagePrompt = (chapter as any).imagePrompt || `A soothing illustration of ${chapter.text.substring(0, 50)}...`;
        const imageUrl = await generateIllustration(imagePrompt);
        
        // 2. Generate Audio
        // We use the simpler generateNarrationBase64 to get data we can store/pass around
        const audioData = await generateNarrationBase64(chapter.text);
        
        updatedChapters.push({
          ...chapter,
          imageUrl,
          audioUrl: audioData
        });
      }

      const finalStory = { ...generatedStory, chapters: updatedChapters };
      onComplete(finalStory);
    } catch (error) {
      console.error(error);
      alert("Failed to generate media. Please check your API key or try again.");
      setStep(WizardStep.REVIEW);
    }
  };

  // --- RENDER STEPS ---

  if (step === WizardStep.INPUT) {
    return (
      <Card className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex items-center gap-2 mb-6 text-indigo-400">
           <button onClick={onBack} className="hover:text-white transition-colors"><ArrowLeft size={20}/></button>
           <span className="font-semibold uppercase tracking-wider text-xs">New Story for {profile.name}</span>
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-2">Define the Chief Aim</h2>
        <p className="text-slate-400 mb-8">
          What positive belief, habit, or trait do you wish to plant in {profile.name}'s subconscious tonight?
        </p>

        <div className="space-y-6">
          <Input 
            label="Chief Aim" 
            placeholder="e.g., Unshakeable Confidence, Kindness to Siblings, Fast Healing..." 
            value={chiefAim}
            onChange={(e) => setChiefAim(e.target.value)}
            className="text-lg"
            autoFocus
          />
          
          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
            <h4 className="text-indigo-400 font-medium text-sm mb-2 flex items-center gap-2">
              <Sparkles size={14} /> Napoleon Hill's Principles Applied:
            </h4>
            <ul className="text-slate-400 text-sm space-y-2 list-disc list-inside">
              <li><strong>Autosuggestion:</strong> A repetitive rhythmic phrase will be woven into the story.</li>
              <li><strong>Boon Reframing:</strong> {profile.fearsOrChallenges ? `We will reframe "${profile.fearsOrChallenges}" as a superpower.` : "Any fears will be reframed as strengths."}</li>
            </ul>
          </div>

          <Button onClick={handleGenerateText} disabled={!chiefAim} className="w-full py-4 text-lg">
            <Wand2 size={20} /> Generate Story Outline
          </Button>
        </div>
      </Card>
    );
  }

  if (step === WizardStep.GENERATING_TEXT) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-6 animate-in fade-in duration-500">
        <LoadingSpinner />
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">Weaving the Narrative...</h3>
          <p className="text-slate-400 max-w-md mx-auto">
            Applying the "Autosuggestion Loop" and structuring the "Hypnagogic Pacing" for {profile.name}.
          </p>
        </div>
      </div>
    );
  }

  if (step === WizardStep.REVIEW && generatedStory) {
    return (
      <div className="max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-500 pb-12">
         <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <BookOpen className="text-indigo-400"/> 
            Review Story Outline
         </h2>
         
         <div className="space-y-6 mb-8">
            <Card>
              <h3 className="text-xl font-bold text-indigo-300 mb-1">{generatedStory.title}</h3>
              <p className="text-slate-500 text-sm mb-4">Autosuggestion Phrase: <span className="text-white italic">"{generatedStory.autosuggestionPhrase}"</span></p>
              
              <div className="space-y-4 divide-y divide-slate-700/50">
                {generatedStory.chapters.map((chapter, idx) => (
                  <div key={idx} className="pt-4 first:pt-0">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Chapter {idx + 1}</span>
                    <p className="text-slate-300 leading-relaxed">{chapter.text}</p>
                  </div>
                ))}
              </div>
            </Card>
         </div>

         <div className="flex gap-4">
            <Button variant="secondary" onClick={() => setStep(WizardStep.INPUT)} className="flex-1">
              Edit Input
            </Button>
            <Button onClick={handleGenerateMedia} className="flex-[2] py-4 text-lg shadow-indigo-500/20">
              <PlayCircle size={24} /> Approve & Generate Experience
            </Button>
         </div>
      </div>
    );
  }

  if (step === WizardStep.GENERATING_MEDIA) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center space-y-6 animate-in fade-in duration-500">
        <div className="relative">
          <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-20 rounded-full"></div>
          <LoadingSpinner />
        </div>
        <div>
          <h3 className="text-2xl font-bold text-white mb-2">Creating the Experience</h3>
          <p className="text-slate-400 max-w-md mx-auto mb-4">
             Synthesizing soothing audio and dreamlike illustrations.
          </p>
          <div className="bg-slate-800 rounded-full px-4 py-1 text-sm text-indigo-300 inline-block border border-indigo-500/30">
            {progress}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
