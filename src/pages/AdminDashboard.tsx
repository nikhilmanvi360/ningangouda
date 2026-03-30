import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, serverTimestamp, doc, updateDoc, deleteDoc, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Job, Application, UserProfile, handleFirestoreError, OperationType } from '../types';
import { Plus, Briefcase, Users, CheckCircle2, XCircle, Trash2, LayoutDashboard, Building2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardProps {
  user: UserProfile;
}

export default function AdminDashboard({ user }: AdminDashboardProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [showJobForm, setShowJobForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'jobs' | 'applications'>('jobs');

  // Job Form State
  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [skills, setSkills] = useState('');
  const [description, setDescription] = useState('');
  const [jobType, setJobType] = useState<'Full-time' | 'Internship' | 'Part-time' | 'Contract'>('Full-time');
  const [location, setLocation] = useState('');
  const [salary, setSalary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user?.uid || user.role !== 'admin') return;

    const jobsQ = query(collection(db, 'jobs'), orderBy('posted_at', 'desc'));
    const unsubscribeJobs = onSnapshot(jobsQ, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
      setJobs(jobsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'jobs');
    });

    const appsQ = query(collection(db, 'applications'), orderBy('applied_at', 'desc'));
    const unsubscribeApps = onSnapshot(appsQ, (snapshot) => {
      const appsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Application));
      setApplications(appsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'applications');
    });

    return () => {
      unsubscribeJobs();
      unsubscribeApps();
    };
  }, [user.uid, user.role]);

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'jobs'), {
        title: jobTitle,
        company: company,
        skills_required: skills,
        description: description,
        type: jobType,
        location: location,
        salary: salary,
        posted_at: new Date().toISOString(),
        posted_by: user.uid
      });
      toast.success('Job posted successfully!');
      setShowJobForm(false);
      setJobTitle('');
      setCompany('');
      setSkills('');
      setDescription('');
      setLocation('');
      setSalary('');
    } catch (error) {
      console.error('Post job error:', error);
      toast.error('Failed to post job.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (window.confirm('Are you sure you want to delete this job?')) {
      try {
        await deleteDoc(doc(db, 'jobs', jobId));
        toast.success('Job deleted successfully!');
      } catch (error) {
        console.error('Delete job error:', error);
        toast.error('Failed to delete job.');
      }
    }
  };

  const handleUpdateStatus = async (appId: string, status: 'accepted' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'applications', appId), {
        status: status
      });
      toast.success(`Application ${status}!`);
    } catch (error) {
      console.error('Update status error:', error);
      toast.error('Failed to update status.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-extrabold text-neutral-900 mb-2">Admin Dashboard</h1>
          <p className="text-neutral-600">Manage your job listings and review applications.</p>
        </div>
        <button 
          onClick={() => setShowJobForm(true)}
          className="flex items-center justify-center gap-2 bg-neutral-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-neutral-800 transition-all shadow-lg hover:shadow-xl"
        >
          <Plus className="w-5 h-5" />
          Post New Job
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 mb-10 bg-white p-2 rounded-2xl border border-neutral-100 shadow-sm w-fit">
        <button 
          onClick={() => setActiveTab('jobs')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'jobs' ? 'bg-neutral-900 text-white shadow-md' : 'text-neutral-500 hover:bg-neutral-50'}`}
        >
          <Briefcase className="w-4 h-4" />
          Jobs ({jobs.length})
        </button>
        <button 
          onClick={() => setActiveTab('applications')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${activeTab === 'applications' ? 'bg-neutral-900 text-white shadow-md' : 'text-neutral-500 hover:bg-neutral-50'}`}
        >
          <Users className="w-4 h-4" />
          Applications ({applications.length})
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {activeTab === 'jobs' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobs.map((job) => (
                <div key={job.id} className="bg-white p-8 rounded-[2.5rem] border border-neutral-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-widest">
                      <Building2 className="w-4 h-4" />
                      {job.company}
                    </div>
                    <button 
                      onClick={() => handleDeleteJob(job.id)}
                      className="text-neutral-300 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                  <h3 className="text-2xl font-extrabold text-neutral-900 mb-3">{job.title}</h3>
                  <p className="text-neutral-600 text-sm line-clamp-3 mb-6 leading-relaxed">{job.description}</p>
                  <div className="flex items-center justify-between pt-6 border-t border-neutral-50">
                    <div className="text-xs text-neutral-400 font-medium">
                      Posted {new Date(job.posted_at).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1 text-neutral-600 font-bold text-xs uppercase tracking-widest">
                      <Users className="w-4 h-4" />
                      {applications.filter(a => a.job_id === job.id).length} applicants
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map((app) => (
                <div key={app.id} className="bg-white p-8 rounded-[2rem] border border-neutral-100 shadow-sm hover:shadow-md transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-widest mb-2">
                        <Users className="w-4 h-4" />
                        {app.user_name}
                      </div>
                      <h3 className="text-2xl font-extrabold text-neutral-900 mb-1">{app.job_title}</h3>
                      <p className="text-neutral-500 font-medium mb-4">{app.user_email}</p>
                      <div className="flex items-center gap-4 text-xs text-neutral-400 font-medium">
                        <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {app.company}</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(app.applied_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {app.status === 'pending' ? (
                        <>
                          <button 
                            onClick={() => handleUpdateStatus(app.id, 'accepted')}
                            className="flex items-center gap-2 px-6 py-3 bg-green-50 text-green-700 border border-green-100 rounded-xl font-bold text-sm hover:bg-green-100 transition-all"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Accept
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(app.id, 'rejected')}
                            className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-700 border border-red-100 rounded-xl font-bold text-sm hover:bg-red-100 transition-all"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <div className={`flex items-center gap-2 px-6 py-3 rounded-xl border font-bold text-sm uppercase tracking-widest ${app.status === 'accepted' ? 'bg-green-50 text-green-700 border-green-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                          {app.status === 'accepted' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          {app.status}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Job Form Modal */}
      <AnimatePresence>
        {showJobForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-10">
                <div className="flex items-center justify-between mb-10">
                  <h2 className="text-3xl font-extrabold text-neutral-900">Post a Job</h2>
                  <button 
                    onClick={() => setShowJobForm(false)}
                    className="p-2 hover:bg-neutral-50 rounded-full transition-colors"
                  >
                    <XCircle className="w-6 h-6 text-neutral-400" />
                  </button>
                </div>

                <form onSubmit={handlePostJob} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Job Title</label>
                      <input 
                        required
                        type="text" 
                        value={jobTitle}
                        onChange={(e) => setJobTitle(e.target.value)}
                        placeholder="e.g. Frontend Developer"
                        className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Company Name</label>
                      <input 
                        required
                        type="text" 
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="e.g. TechCorp"
                        className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Job Type</label>
                      <select 
                        required
                        value={jobType}
                        onChange={(e) => setJobType(e.target.value as any)}
                        className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Location</label>
                      <input 
                        required
                        type="text" 
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Remote or City, Country"
                        className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Salary (Optional)</label>
                    <input 
                      type="text" 
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      placeholder="e.g. $50k - $80k"
                      className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Required Skills</label>
                    <input 
                      required
                      type="text" 
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      placeholder="e.g. React, TypeScript, Tailwind (comma separated)"
                      className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest">Job Description</label>
                    <textarea 
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the role, responsibilities, and requirements..."
                      className="w-full p-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium min-h-[150px]"
                    />
                  </div>

                  <button 
                    disabled={submitting}
                    type="submit"
                    className="w-full bg-neutral-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-neutral-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
                  >
                    {submitting ? 'Posting...' : 'Post Job Listing'}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
