'use client';

import { AutobiographyData } from '@/lib/types';
import { useState } from 'react';
import { Type, Image, Quote } from 'lucide-react';

interface Props {
  data: AutobiographyData;
  setData: (data: AutobiographyData) => void;
}

export default function CustomizationPanel({ data, setData }: Props) {
  const [newQuote, setNewQuote] = useState('');

  const fontFamilies = [
    { value: 'serif', label: 'Serif (Traditional)', example: 'font-serif' },
    { value: 'sans', label: 'Sans-serif (Modern)', example: 'font-sans' },
    { value: 'mono', label: 'Monospace (Technical)', example: 'font-mono' },
  ];

  const coverStyles = [
    { value: 'classic', label: 'Classic', color: 'bg-gradient-to-br from-amber-100 to-amber-200' },
    { value: 'modern', label: 'Modern', color: 'bg-gradient-to-br from-indigo-500 to-purple-500' },
    { value: 'elegant', label: 'Elegant', color: 'bg-gradient-to-br from-gray-800 to-gray-900' },
    { value: 'vibrant', label: 'Vibrant', color: 'bg-gradient-to-br from-pink-500 to-orange-500' },
  ];

  const updateCustomization = (field: string, value: any) => {
    setData({
      ...data,
      customization: {
        ...data.customization,
        [field]: value,
      } as any,
    });
  };

  const addQuote = () => {
    if (!newQuote.trim()) return;

    const quotes = data.customization?.quotes || [];
    updateCustomization('quotes', [...quotes, newQuote]);
    setNewQuote('');
  };

  const removeQuote = (index: number) => {
    const quotes = data.customization?.quotes || [];
    updateCustomization(
      'quotes',
      quotes.filter((_, i) => i !== index)
    );
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="card">
        <h2 className="section-title">Customization</h2>
        <p className="text-gray-600 mb-6">
          Personalize the look and feel of your autobiography.
        </p>

        {/* Title */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Autobiography Title
          </label>
          <input
            type="text"
            value={data.customization?.title || ''}
            onChange={(e) => updateCustomization('title', e.target.value)}
            className="input-field"
            placeholder="My Life Story"
          />
        </div>

        {/* Cover Style */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Cover Style
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {coverStyles.map((style) => (
              <button
                key={style.value}
                onClick={() => updateCustomization('coverStyle', style.value)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  data.customization?.coverStyle === style.value
                    ? 'border-primary'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`h-24 rounded-lg mb-2 ${style.color}`}></div>
                <div className="text-sm font-medium text-gray-900">{style.label}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Font Family */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Font Style
          </label>
          <div className="grid md:grid-cols-3 gap-4">
            {fontFamilies.map((font) => (
              <button
                key={font.value}
                onClick={() => updateCustomization('fontFamily', font.value)}
                className={`p-4 rounded-lg border-2 transition-all text-left ${
                  data.customization?.fontFamily === font.value
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`text-lg mb-1 ${font.example}`}>{font.label}</div>
                <div className={`text-sm text-gray-600 ${font.example}`}>
                  The quick brown fox
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Quotes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Inspirational Quotes
          </label>
          <p className="text-sm text-gray-600 mb-3">
            Add meaningful quotes that represent your life philosophy
          </p>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newQuote}
              onChange={(e) => setNewQuote(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && addQuote()}
              className="input-field"
              placeholder="Enter a quote..."
            />
            <button onClick={addQuote} className="btn-primary">
              Add
            </button>
          </div>

          <div className="space-y-2">
            {(data.customization?.quotes || []).map((quote, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg group"
              >
                <Quote className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <p className="flex-1 text-gray-700 italic">{quote}</p>
                <button
                  onClick={() => removeQuote(index)}
                  className="text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          {(data.customization?.quotes || []).length === 0 && (
            <p className="text-gray-400 text-sm text-center py-4">
              No quotes added yet
            </p>
          )}
        </div>
      </div>

      {/* Preview */}
      <div className="card">
        <h3 className="font-semibold text-gray-900 mb-4">Preview</h3>
        <div
          className={`p-8 rounded-lg ${
            coverStyles.find((s) => s.value === data.customization?.coverStyle)?.color ||
            'bg-gradient-to-br from-amber-100 to-amber-200'
          }`}
        >
          <div
            className={`text-center ${
              fontFamilies.find((f) => f.value === data.customization?.fontFamily)?.example ||
              'font-serif'
            }`}
          >
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              {data.customization?.title || 'My Life Story'}
            </h1>
            <p className="text-xl text-gray-700">
              {data.personalInfo?.name || 'Your Name'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
