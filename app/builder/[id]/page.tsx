'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc, setDoc, addDoc, collection } from 'firebase/firestore';
import { AutobiographyData, WritingStyle } from '@/lib/types';
import BuilderForm from '@/components/BuilderForm';
import StoryGenerator from '@/components/StoryGenerator';
import TimelineView from '@/components/TimelineView';
import CustomizationPanel from '@/components/CustomizationPanel';
import { ArrowLeft, Save, Sparkles, Calendar, Settings } from 'lucide-react';
import Link from 'next/link';

export default function BuilderPage() {
  const params = useParams();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'form' | 'generate' | 'timeline' | 'customize'>('form');
  const [data, setData] = useState<AutobiographyData>({
    userId: '',
    personalInfo: { name: '', dateOfBirth: '', birthplace: '', background: '' },
    childhood: { memories: '', earlyYears: '' },
    education: { schools: '', experiences: '', achievements: '' },
    career: { jobs: '', accomplishments: '', milestones: '' },
    family: { relationships: '', importantPeople: '' },
    challenges: { difficulties: '', lessons: '', growth: '' },
    dreams: { beliefs: '', values: '', futureGoals: '' },
    customization: { title: '', coverStyle: '', fontFamily: '', quotes: [] },
    lastUpdated: new Date(),
    createdAt: new Date(),
  });

  const isNew = params.id === 'new';

  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push('/');
        return;
      }
      setUser(user);

      if (!isNew) {
        await loadData(params.id as string);
      } else {
        setData(prev => ({ ...prev, userId: user.uid }));
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, [router, params.id, isNew]);

  const loadData = async (id: string) => {
    if (!db) return;
    try {
      const docRef = doc(db, 'autobiographies', id);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setData({ id, ...docSnap.data() } as AutobiographyData);
      }
    } catch (err) {
      console.error('Error loading data:', err);
    }
  };

  const handleSave = async () => {
    if (!user || !db) return;

    setSaving(true);
    try {
      const saveData = {
        ...data,
        userId: user.uid,
        lastUpdated: new Date(),
      };

      if (isNew) {
        const docRef = await addDoc(collection(db, 'autobiographies'), saveData);
        router.push(`/builder/${docRef.id}`);
      } else {
        await setDoc(doc(db, 'autobiographies', params.id as string), saveData);
      }
    } catch (err) {
      console.error('Save error:', err);
      alert('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/dashboard">
            <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
              Back to Dashboard
            </button>
          </Link>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex gap-2 bg-white rounded-lg p-2 shadow-sm">
            <button
              onClick={() => setActiveTab('form')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-all ${
                activeTab === 'form'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Save className="w-4 h-4" />
              Data Collection
            </button>
            <button
              onClick={() => setActiveTab('generate')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-all ${
                activeTab === 'generate'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Generate Story
            </button>
            <button
              onClick={() => setActiveTab('timeline')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-all ${
                activeTab === 'timeline'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Timeline
            </button>
            <button
              onClick={() => setActiveTab('customize')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg transition-all ${
                activeTab === 'customize'
                  ? 'bg-primary text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Settings className="w-4 h-4" />
              Customize
            </button>
          </div>
        </div>

        {activeTab === 'form' && <BuilderForm data={data} setData={setData} />}
        {activeTab === 'generate' && <StoryGenerator data={data} setData={setData} onSave={handleSave} />}
        {activeTab === 'timeline' && <TimelineView data={data} />}
        {activeTab === 'customize' && <CustomizationPanel data={data} setData={setData} />}
      </div>
    </div>
  );
}
