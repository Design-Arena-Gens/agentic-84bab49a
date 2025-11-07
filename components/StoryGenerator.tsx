'use client';

import { useState } from 'react';
import { AutobiographyData, WritingStyle } from '@/lib/types';
import { Sparkles, Loader2 } from 'lucide-react';

interface Props {
  data: AutobiographyData;
  setData: (data: AutobiographyData) => void;
  onSave: () => Promise<void>;
}

export default function StoryGenerator({ data, setData, onSave }: Props) {
  const [selectedStyle, setSelectedStyle] = useState<WritingStyle>('emotional');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const styles: { value: WritingStyle; label: string; description: string }[] = [
    { value: 'emotional', label: 'Emotional', description: 'Heartfelt and touching narrative' },
    { value: 'professional', label: 'Professional', description: 'Formal and polished writing' },
    { value: 'simple', label: 'Simple', description: 'Clear and straightforward storytelling' },
    { value: 'poetic', label: 'Poetic', description: 'Lyrical and artistic expression' },
  ];

  const generateStory = async () => {
    setGenerating(true);
    setError('');

    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, style: selectedStyle }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate story');
      }

      const result = await response.json();
      setData({ ...data, generatedStory: result.story });
      await onSave();
    } catch (err: any) {
      setError(err.message || 'Failed to generate story. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const hasEnoughData = () => {
    return (
      data.personalInfo?.name &&
      (data.childhood?.memories ||
        data.education?.schools ||
        data.career?.jobs ||
        data.family?.relationships)
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card">
        <h2 className="section-title">AI Story Generator</h2>
        <p className="text-gray-600 mb-6">
          Transform your life data into a beautifully written autobiography using AI.
        </p>

        <div className="mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Choose Writing Style:</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {styles.map((style) => (
              <button
                key={style.value}
                onClick={() => setSelectedStyle(style.value)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  selectedStyle === style.value
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-semibold text-gray-900 mb-1">{style.label}</div>
                <div className="text-sm text-gray-600">{style.description}</div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
            {error}
          </div>
        )}

        {!hasEnoughData() && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 p-3 rounded-lg mb-4 text-sm">
            Please fill in at least your name and one other section before generating your story.
          </div>
        )}

        <button
          onClick={generateStory}
          disabled={generating || !hasEnoughData()}
          className="btn-primary flex items-center gap-2"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Generate Story
            </>
          )}
        </button>
      </div>

      {data.generatedStory && (
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="section-title mb-0">Generated Story</h3>
            <button
              onClick={generateStory}
              disabled={generating}
              className="btn-secondary text-sm"
            >
              Regenerate
            </button>
          </div>

          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
            <textarea
              value={data.generatedStory}
              onChange={(e) => setData({ ...data, generatedStory: e.target.value })}
              className="w-full h-96 p-4 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="Your generated story will appear here..."
            />
          </div>

          <p className="text-sm text-gray-600 mt-3">
            You can edit the generated story directly. Don't forget to save your changes!
          </p>
        </div>
      )}
    </div>
  );
}
