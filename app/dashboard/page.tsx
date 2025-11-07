'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { AutobiographyData } from '@/lib/types';
import { BookOpen, Plus, LogOut, Edit, Trash2, Eye, Download } from 'lucide-react';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [autobiographies, setAutobiographies] = useState<AutobiographyData[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push('/');
        return;
      }
      setUser(user);
      await loadAutobiographies(user.uid);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [router]);

  const loadAutobiographies = async (userId: string) => {
    if (!db) return;
    try {
      const q = query(collection(db, 'autobiographies'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as AutobiographyData[];
      setAutobiographies(data);
    } catch (err) {
      console.error('Error loading autobiographies:', err);
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    try {
      await signOut(auth);
      router.push('/');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this autobiography?')) return;
    if (!db) return;

    try {
      await deleteDoc(doc(db, 'autobiographies', id));
      setAutobiographies(autobiographies.filter(a => a.id !== id));
    } catch (err) {
      console.error('Delete error:', err);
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
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-gray-900">Autobiography Builder</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{user?.email}</span>
            <button onClick={handleSignOut} className="btn-secondary flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900">My Autobiographies</h2>
          <Link href="/builder/new">
            <button className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Create New
            </button>
          </Link>
        </div>

        {autobiographies.length === 0 ? (
          <div className="card text-center py-16">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No autobiographies yet</h3>
            <p className="text-gray-500 mb-6">Start your journey by creating your first autobiography</p>
            <Link href="/builder/new">
              <button className="btn-primary">Get Started</button>
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {autobiographies.map((auto) => (
              <div key={auto.id} className="card hover:shadow-xl transition-shadow">
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {auto.customization?.title || auto.personalInfo?.name || 'Untitled'}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  Last updated: {new Date(auto.lastUpdated).toLocaleDateString()}
                </p>

                <div className="flex gap-2">
                  <Link href={`/builder/${auto.id}`} className="flex-1">
                    <button className="btn-primary w-full flex items-center justify-center gap-2 text-sm">
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                  </Link>
                  <Link href={`/view/${auto.id}`}>
                    <button className="btn-secondary flex items-center gap-2 text-sm">
                      <Eye className="w-4 h-4" />
                    </button>
                  </Link>
                  <button
                    onClick={() => handleDelete(auto.id!)}
                    className="btn-secondary text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
