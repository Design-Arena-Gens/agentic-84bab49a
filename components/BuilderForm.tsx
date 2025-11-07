'use client';

import { AutobiographyData } from '@/lib/types';
import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  data: AutobiographyData;
  setData: (data: AutobiographyData) => void;
}

export default function BuilderForm({ data, setData }: Props) {
  const [expandedSection, setExpandedSection] = useState<string>('personal');

  const sections = [
    {
      id: 'personal',
      title: '1. Personal Information',
      fields: [
        { key: 'personalInfo.name', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
        { key: 'personalInfo.dateOfBirth', label: 'Date of Birth', type: 'date' },
        { key: 'personalInfo.birthplace', label: 'Birthplace', type: 'text', placeholder: 'New York, USA' },
        { key: 'personalInfo.background', label: 'Background', type: 'textarea', placeholder: 'Tell us about your family background, culture, and early environment...' },
      ],
    },
    {
      id: 'childhood',
      title: '2. Childhood Memories',
      fields: [
        { key: 'childhood.memories', label: 'Favorite Memories', type: 'textarea', placeholder: 'Describe your fondest childhood memories...' },
        { key: 'childhood.earlyYears', label: 'Early Years Experience', type: 'textarea', placeholder: 'What was life like growing up? What shaped you as a child?' },
      ],
    },
    {
      id: 'education',
      title: '3. Education Journey',
      fields: [
        { key: 'education.schools', label: 'Schools & Universities', type: 'textarea', placeholder: 'List your educational institutions and years attended...' },
        { key: 'education.experiences', label: 'Educational Experiences', type: 'textarea', placeholder: 'Memorable teachers, subjects you loved, challenges faced...' },
        { key: 'education.achievements', label: 'Academic Achievements', type: 'textarea', placeholder: 'Degrees, awards, special accomplishments...' },
      ],
    },
    {
      id: 'career',
      title: '4. Career & Achievements',
      fields: [
        { key: 'career.jobs', label: 'Career Path', type: 'textarea', placeholder: 'Your professional journey and roles held...' },
        { key: 'career.accomplishments', label: 'Key Accomplishments', type: 'textarea', placeholder: 'Major achievements, projects, or contributions...' },
        { key: 'career.milestones', label: 'Career Milestones', type: 'textarea', placeholder: 'Turning points and significant moments...' },
      ],
    },
    {
      id: 'family',
      title: '5. Family & Relationships',
      fields: [
        { key: 'family.relationships', label: 'Important Relationships', type: 'textarea', placeholder: 'Spouse, children, close friends...' },
        { key: 'family.importantPeople', label: 'People Who Shaped You', type: 'textarea', placeholder: 'Mentors, role models, influential figures...' },
      ],
    },
    {
      id: 'challenges',
      title: '6. Life Challenges & Lessons',
      fields: [
        { key: 'challenges.difficulties', label: 'Major Challenges', type: 'textarea', placeholder: 'Difficult periods, obstacles overcome...' },
        { key: 'challenges.lessons', label: 'Lessons Learned', type: 'textarea', placeholder: 'What did these experiences teach you?' },
        { key: 'challenges.growth', label: 'Personal Growth', type: 'textarea', placeholder: 'How have you evolved through challenges?' },
      ],
    },
    {
      id: 'dreams',
      title: '7. Dreams, Beliefs & Future',
      fields: [
        { key: 'dreams.beliefs', label: 'Core Beliefs', type: 'textarea', placeholder: 'What do you believe in? Your philosophy of life...' },
        { key: 'dreams.values', label: 'Values & Principles', type: 'textarea', placeholder: 'What matters most to you?' },
        { key: 'dreams.futureGoals', label: 'Future Goals & Dreams', type: 'textarea', placeholder: 'What are you looking forward to?' },
      ],
    },
  ];

  const updateField = (path: string, value: string) => {
    const keys = path.split('.');
    const newData = { ...data };
    let current: any = newData;

    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]];
    }

    current[keys[keys.length - 1]] = value;
    setData(newData);
  };

  const getFieldValue = (path: string): string => {
    const keys = path.split('.');
    let current: any = data;

    for (const key of keys) {
      current = current?.[key];
    }

    return current || '';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      {sections.map((section) => (
        <div key={section.id} className="card">
          <button
            onClick={() => setExpandedSection(expandedSection === section.id ? '' : section.id)}
            className="w-full flex items-center justify-between mb-4"
          >
            <h3 className="text-xl font-bold text-gray-900">{section.title}</h3>
            {expandedSection === section.id ? (
              <ChevronUp className="w-5 h-5 text-gray-600" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-600" />
            )}
          </button>

          {expandedSection === section.id && (
            <div className="space-y-4">
              {section.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {field.label}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      value={getFieldValue(field.key)}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      className="textarea-field"
                      placeholder={field.placeholder}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={getFieldValue(field.key)}
                      onChange={(e) => updateField(field.key, e.target.value)}
                      className="input-field"
                      placeholder={field.placeholder}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      <div className="card bg-blue-50 border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>Tip:</strong> Be as detailed as possible. The more information you provide, the richer your generated autobiography will be!
        </p>
      </div>
    </div>
  );
}
