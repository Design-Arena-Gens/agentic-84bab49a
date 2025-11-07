'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import AuthPage from '@/components/AuthPage';
import { BookOpen, Sparkles, Clock, Download } from 'lucide-react';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      if (user) {
        router.push('/dashboard');
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Autobiography Data Builder
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Transform your life experiences into a beautifully written autobiography with AI assistance
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto mb-16">
          <div className="card">
            <div className="flex items-center mb-4">
              <BookOpen className="w-8 h-8 text-primary mr-3" />
              <h3 className="text-xl font-semibold">Step-by-Step Guidance</h3>
            </div>
            <p className="text-gray-600">
              Collect your life stories through guided questions covering childhood, education, career, family, and more.
            </p>
          </div>

          <div className="card">
            <div className="flex items-center mb-4">
              <Sparkles className="w-8 h-8 text-primary mr-3" />
              <h3 className="text-xl font-semibold">AI Story Generation</h3>
            </div>
            <p className="text-gray-600">
              Transform your data into compelling narratives with multiple writing styles: Emotional, Professional, Simple, or Poetic.
            </p>
          </div>

          <div className="card">
            <div className="flex items-center mb-4">
              <Clock className="w-8 h-8 text-primary mr-3" />
              <h3 className="text-xl font-semibold">Visual Timeline</h3>
            </div>
            <p className="text-gray-600">
              View your life events in an interactive timeline with the ability to add images and notes.
            </p>
          </div>

          <div className="card">
            <div className="flex items-center mb-4">
              <Download className="w-8 h-8 text-primary mr-3" />
              <h3 className="text-xl font-semibold">Export & Share</h3>
            </div>
            <p className="text-gray-600">
              Download your autobiography as PDF or DOCX, or create a shareable link for family and friends.
            </p>
          </div>
        </div>

        <div className="max-w-md mx-auto">
          <AuthPage />
        </div>
      </div>
    </div>
  );
}
