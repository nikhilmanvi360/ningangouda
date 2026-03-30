import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, updateDoc, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Application, UserProfile, handleFirestoreError, OperationType, Job } from '../types';
import { User, Briefcase, CheckCircle2, Clock, XCircle, Edit2, Save, X, Sparkles, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  user: UserProfile;
}

export default function Dashboard({ user }: DashboardProps) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [recommendedJobs, setRecommendedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [skills, setSkills] = useState(user.skills || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user?.uid) return;

    const q = query(collection(db, 'applications'), where('user_id', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const appsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
      setApplications(appsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'applications');
    });

    return () => unsubscribe();
  }, [user.uid]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!user.skills) return;
      
      const userSkills = user.skills.toLowerCase().split(',').map(s => s.trim());
      const q = query(collection(db, 'jobs'), orderBy('posted_at', 'desc'), limit(10));
      const snapshot = await getDocs(q);
      
      const allJobs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
      
      // Simple matching logic: check if any user skill matches job skills
      const matched = allJobs.filter(job => {
        const jobSkills = job.skills_required.toLowerCase().split(',').map(s => s.trim());
        return userSkills.some(skill => jobSkills.includes(skill));
      }).slice(0, 3);
      
      setRecommendedJobs(matched);
    };

    fetchRecommendations();
  }, [user.skills]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        skills: skills
      });
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (error) {
      console.error('Update profile error:', error);
      toast.error('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return 'bg-green-50 text-green-700 border-green-100';
      case 'rejected': return 'bg-red-50 text-red-700 border-red-100';
      default: return 'bg-blue-50 text-blue-700 border-blue-100';
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Profile Sidebar */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-10 rounded-[2.5rem] border border-neutral-100 shadow-sm">
            <div className="w-24 h-24 bg-neutral-50 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border border-neutral-200">
              <User className="w-12 h-12 text-neutral-400" />
            </div>
            <div className="text-center mb-10">
              <h2 className="text-2xl font-extrabold text-neutral-900 mb-2">{user.name}</h2>
              <p className="text-neutral-500 font-medium">{user.email}</p>
              <div className="mt-4 inline-block px-4 py-1 bg-neutral-900 text-white text-xs font-bold rounded-full uppercase tracking-widest">
                Student
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-neutral-400 uppercase tracking-widest">My Skills</h3>
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="text-primary hover:text-primary/80 transition-colors"
                >
                  {isEditing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
                </button>
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <textarea 
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="Enter your skills (comma separated)..."
                    className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all text-sm font-medium min-h-[120px]"
                  />
                  <button 
                    onClick={handleSaveProfile}
                    disabled={saving}
                    className="w-full bg-neutral-900 text-white py-3 rounded-xl font-bold hover:bg-neutral-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save Profile'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills ? skills.split(',').map(skill => (
                    <span key={skill} className="px-3 py-1 bg-neutral-50 text-neutral-600 text-xs font-bold rounded-full border border-neutral-100">
                      {skill.trim()}
                    </span>
                  )) : (
                    <p className="text-neutral-400 text-sm italic">No skills added yet.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Recommendations */}
          {recommendedJobs.length > 0 && (
            <div className="bg-neutral-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-[60px] rounded-full -mr-16 -mt-16"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-6">
                  <Sparkles className="w-4 h-4" />
                  Recommended for you
                </div>
                <div className="space-y-6">
                  {recommendedJobs.map(job => (
                    <a key={job.id} href="/jobs" className="block group">
                      <h4 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">{job.title}</h4>
                      <div className="flex items-center gap-3 text-neutral-400 text-[10px] font-bold uppercase tracking-widest">
                        <span>{job.company}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Applications Main Content */}
        <div className="lg:col-span-2">
          <div className="mb-10 flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-neutral-900 mb-2">My Applications</h1>
              <p className="text-neutral-600">Track the status of your job applications.</p>
            </div>
            <div className="bg-white px-6 py-3 rounded-2xl border border-neutral-100 shadow-sm">
              <span className="text-3xl font-bold text-neutral-900">{applications.length}</span>
              <span className="ml-2 text-neutral-400 font-bold uppercase tracking-widest text-xs">Total</span>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence>
                {applications.length > 0 ? (
                  applications.map((app, index) => (
                    <motion.div 
                      key={app.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-white p-8 rounded-[2rem] border border-neutral-100 shadow-sm hover:shadow-md transition-all group"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-widest mb-2">
                            <Briefcase className="w-4 h-4" />
                            {app.company}
                          </div>
                          <h3 className="text-2xl font-extrabold text-neutral-900 mb-2 group-hover:text-primary transition-colors">
                            {app.job_title}
                          </h3>
                          <div className="text-sm text-neutral-400 font-medium">
                            Applied on {new Date(app.applied_at).toLocaleDateString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className={`flex items-center gap-2 px-6 py-3 rounded-xl border font-bold text-sm uppercase tracking-widest ${getStatusColor(app.status)}`}>
                            {getStatusIcon(app.status)}
                            {app.status}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="text-center py-20 bg-white rounded-[2rem] border border-dashed border-neutral-200">
                    <Briefcase className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-neutral-900 mb-2">No applications yet</h3>
                    <p className="text-neutral-500 mb-8">Start applying for jobs to see them here.</p>
                    <a 
                      href="/jobs" 
                      className="inline-block bg-neutral-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-neutral-800 transition-all"
                    >
                      Browse Jobs
                    </a>
                  </div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
