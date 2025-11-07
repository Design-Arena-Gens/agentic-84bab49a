'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { AutobiographyData } from '@/lib/types';
import { ArrowLeft, Download, Share2 } from 'lucide-react';
import Link from 'next/link';

export default function ViewPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AutobiographyData | null>(null);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    if (!db) {
      setLoading(false);
      return;
    }
    try {
      const docRef = doc(db, 'autobiographies', params.id as string);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setData({ id: docSnap.id, ...docSnap.data() } as AutobiographyData);
      }
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data, format }),
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `autobiography.${format}`;
      a.click();
    } catch (err) {
      console.error('Export error:', err);
      alert('Export failed. Please try again.');
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert('Link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Autobiography not found</h2>
          <Link href="/dashboard">
            <button className="btn-primary">Back to Dashboard</button>
          </Link>
        </div>
      </div>
    );
  }

  const fontClass = {
    serif: 'font-serif',
    sans: 'font-sans',
    mono: 'font-mono',
  }[data.customization?.fontFamily || 'serif'];

  const coverColor = {
    classic: 'from-amber-100 to-amber-200',
    modern: 'from-indigo-500 to-purple-500',
    elegant: 'from-gray-800 to-gray-900',
    vibrant: 'from-pink-500 to-orange-500',
  }[data.customization?.coverStyle || 'classic'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <nav className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard">
            <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>
          </Link>
          <div className="flex gap-2">
            <button
              onClick={() => handleExport('pdf')}
              className="btn-secondary flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              PDF
            </button>
            <button
              onClick={() => handleExport('docx')}
              className="btn-secondary flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              DOCX
            </button>
            <button
              onClick={handleShare}
              className="btn-primary flex items-center gap-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Cover Page */}
        <div
          className={`bg-gradient-to-br ${coverColor} rounded-xl p-16 mb-8 text-center shadow-xl`}
        >
          <h1 className={`text-5xl font-bold mb-4 ${fontClass}`}>
            {data.customization?.title || 'My Life Story'}
          </h1>
          <p className={`text-2xl ${fontClass}`}>{data.personalInfo?.name}</p>
        </div>

        {/* Generated Story */}
        {data.generatedStory && (
          <div className="card mb-8">
            <div className={`prose prose-lg max-w-none ${fontClass}`}>
              <div className="whitespace-pre-wrap">{data.generatedStory}</div>
            </div>
          </div>
        )}

        {/* Quotes */}
        {data.customization?.quotes && data.customization.quotes.length > 0 && (
          <div className="card mb-8 bg-gradient-to-r from-purple-50 to-pink-50">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Inspirational Quotes</h2>
            <div className="space-y-4">
              {data.customization.quotes.map((quote, index) => (
                <blockquote key={index} className="italic text-gray-700 border-l-4 border-primary pl-4">
                  "{quote}"
                </blockquote>
              ))}
            </div>
          </div>
        )}

        {/* Raw Data Sections */}
        {!data.generatedStory && (
          <div className="space-y-6">
            {data.personalInfo?.background && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Background</h2>
                <p className={`text-gray-700 ${fontClass}`}>{data.personalInfo.background}</p>
              </div>
            )}

            {data.childhood?.memories && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Childhood Memories</h2>
                <p className={`text-gray-700 ${fontClass}`}>{data.childhood.memories}</p>
              </div>
            )}

            {data.education?.experiences && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Education Journey</h2>
                <p className={`text-gray-700 ${fontClass}`}>{data.education.experiences}</p>
              </div>
            )}

            {data.career?.accomplishments && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Career Achievements</h2>
                <p className={`text-gray-700 ${fontClass}`}>{data.career.accomplishments}</p>
              </div>
            )}

            {data.dreams?.beliefs && (
              <div className="card">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Beliefs & Dreams</h2>
                <p className={`text-gray-700 ${fontClass}`}>{data.dreams.beliefs}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
