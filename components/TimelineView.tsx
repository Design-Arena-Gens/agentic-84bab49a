'use client';

import { AutobiographyData, TimelineEvent } from '@/lib/types';
import { useState, useEffect } from 'react';
import { Calendar, Plus, Edit, Trash2 } from 'lucide-react';

interface Props {
  data: AutobiographyData;
}

export default function TimelineView({ data }: Props) {
  const [events, setEvents] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    generateTimelineEvents();
  }, [data]);

  const generateTimelineEvents = () => {
    const newEvents: TimelineEvent[] = [];

    if (data.personalInfo?.dateOfBirth) {
      newEvents.push({
        id: '1',
        year: new Date(data.personalInfo.dateOfBirth).getFullYear().toString(),
        title: 'Born',
        description: `Born in ${data.personalInfo.birthplace || 'unknown location'}`,
        category: 'personal',
      });
    }

    if (data.education?.schools) {
      const educationYear = data.personalInfo?.dateOfBirth
        ? (new Date(data.personalInfo.dateOfBirth).getFullYear() + 5).toString()
        : 'Unknown';
      newEvents.push({
        id: '2',
        year: educationYear,
        title: 'Education Journey Begins',
        description: data.education.schools.substring(0, 100) + '...',
        category: 'education',
      });
    }

    if (data.career?.jobs) {
      const careerYear = data.personalInfo?.dateOfBirth
        ? (new Date(data.personalInfo.dateOfBirth).getFullYear() + 22).toString()
        : 'Unknown';
      newEvents.push({
        id: '3',
        year: careerYear,
        title: 'Career Path',
        description: data.career.jobs.substring(0, 100) + '...',
        category: 'career',
      });
    }

    if (data.family?.relationships) {
      newEvents.push({
        id: '4',
        year: 'Present',
        title: 'Family & Relationships',
        description: data.family.relationships.substring(0, 100) + '...',
        category: 'family',
      });
    }

    setEvents(newEvents);
  };

  const getCategoryColor = (category: TimelineEvent['category']) => {
    const colors = {
      childhood: 'bg-pink-500',
      education: 'bg-blue-500',
      career: 'bg-green-500',
      family: 'bg-purple-500',
      personal: 'bg-yellow-500',
    };
    return colors[category] || 'bg-gray-500';
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="card mb-6">
        <h2 className="section-title">Life Timeline</h2>
        <p className="text-gray-600 mb-4">
          A visual representation of your life events and milestones.
        </p>
      </div>

      {events.length === 0 ? (
        <div className="card text-center py-16">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No timeline events yet</h3>
          <p className="text-gray-500">
            Fill in your data to automatically generate timeline events
          </p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>

          <div className="space-y-8">
            {events.map((event, index) => (
              <div key={event.id} className="relative pl-20">
                <div
                  className={`absolute left-5 w-6 h-6 rounded-full ${getCategoryColor(
                    event.category
                  )} border-4 border-white shadow`}
                ></div>

                <div className="card hover:shadow-xl transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="text-sm font-semibold text-primary mb-1">
                        {event.year}
                      </div>
                      <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                    </div>
                    <span
                      className={`text-xs px-3 py-1 rounded-full text-white ${getCategoryColor(
                        event.category
                      )}`}
                    >
                      {event.category}
                    </span>
                  </div>
                  <p className="text-gray-600">{event.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card mt-6 bg-blue-50 border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Timeline events are automatically generated from your data. More
          advanced timeline editing features coming soon!
        </p>
      </div>
    </div>
  );
}
