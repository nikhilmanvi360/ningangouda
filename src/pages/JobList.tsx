import { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, addDoc, getDocs, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Job, UserProfile, handleFirestoreError, OperationType } from '../types';
import { Briefcase, Building2, Search, Filter, CheckCircle2, AlertCircle, X, XCircle, MapPin, DollarSign, ChevronRight, Info } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';

interface JobListProps {
  user: UserProfile | null;
}

export default function JobList({ user }: JobListProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [applying, setApplying] = useState<string | null>(null);
  const [userApplications, setUserApplications] = useState<string[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'jobs'), orderBy('posted_at', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job));
      setJobs(jobsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'jobs');
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      const fetchUserApplications = async () => {
        const q = query(collection(db, 'applications'), where('user_id', '==', user.uid));
        const snapshot = await getDocs(q);
        const appliedJobIds = snapshot.docs.map(doc => doc.data().job_id);
        setUserApplications(appliedJobIds);
      };
      fetchUserApplications();
    }
  }, [user]);

  const handleApply = async (job: Job) => {
    if (!user) {
      toast.error('Please login to apply for jobs.');
      return;
    }

    if (userApplications.includes(job.id)) {
      toast.error('You have already applied for this job.');
      return;
    }

    setApplying(job.id);
    try {
      await addDoc(collection(db, 'applications'), {
        user_id: user.uid,
        job_id: job.id,
        status: 'pending',
        applied_at: new Date().toISOString(),
        user_name: user.name,
        user_email: user.email,
        job_title: job.title,
        company: job.company
      });
      setUserApplications(prev => [...prev, job.id]);
      toast.success(`Applied for ${job.title} at ${job.company}!`);
    } catch (error) {
      console.error('Apply error:', error);
      toast.error('Failed to apply. Please try again.');
    } finally {
      setApplying(null);
    }
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.skills_required.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'All' || job.type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-12">
        <h1 className="text-4xl font-extrabold text-neutral-900 mb-4">Browse Opportunities</h1>
        <p className="text-neutral-600">Find the perfect internship or job that matches your skills.</p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-10">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search by title, company, location, or skills..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
          {['All', 'Full-time', 'Internship', 'Part-time', 'Contract'].map(type => (
            <button 
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-6 py-4 rounded-2xl font-bold whitespace-nowrap transition-all border ${typeFilter === type ? 'bg-neutral-900 text-white border-neutral-900 shadow-md' : 'bg-white text-neutral-500 border-neutral-200 hover:bg-neutral-50'}`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Job List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <AnimatePresence>
          {filteredJobs.length > 0 ? (
            filteredJobs.map((job, index) => (
              <motion.div 
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-8 rounded-[2.5rem] border border-neutral-100 shadow-sm hover:shadow-xl transition-all group flex flex-col h-full"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-widest">
                    <Building2 className="w-4 h-4" />
                    {job.company}
                  </div>
                  <div className="px-3 py-1 bg-neutral-50 text-neutral-400 text-[10px] font-bold rounded-full border border-neutral-100 uppercase tracking-widest">
                    {job.type}
                  </div>
                </div>

                <h3 className="text-2xl font-extrabold text-neutral-900 mb-2 group-hover:text-primary transition-colors">
                  {job.title}
                </h3>
                
                <div className="flex items-center gap-4 text-neutral-400 text-xs font-medium mb-6">
                  <span className="flex items-center gap-1"><Filter className="w-3 h-3" /> {job.location}</span>
                  {job.salary && <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" /> {job.salary}</span>}
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  {job.skills_required.split(',').map(skill => (
                    <span key={skill} className="px-3 py-1 bg-neutral-50 text-neutral-600 text-[10px] font-bold rounded-full border border-neutral-100">
                      {skill.trim()}
                    </span>
                  ))}
                </div>

                <p className="text-neutral-600 text-sm leading-relaxed mb-8 line-clamp-3">
                  {job.description}
                </p>

                <div className="mt-auto flex items-center justify-between pt-6 border-t border-neutral-50">
                  <button 
                    onClick={() => setSelectedJob(job)}
                    className="text-neutral-400 hover:text-neutral-900 text-sm font-bold transition-colors"
                  >
                    View Details
                  </button>
                  {userApplications.includes(job.id) ? (
                    <div className="flex items-center gap-2 text-green-600 font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4" />
                      Applied
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleApply(job)}
                      disabled={applying === job.id}
                      className="bg-neutral-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-neutral-800 transition-all shadow-md disabled:opacity-50"
                    >
                      {applying === job.id ? '...' : 'Apply'}
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-full text-center py-20 bg-white rounded-[3rem] border border-dashed border-neutral-200">
              <AlertCircle className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-neutral-900 mb-2">No jobs found</h3>
              <p className="text-neutral-500">Try searching for something else or check back later.</p>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Job Details Modal */}
      <AnimatePresence>
        {selectedJob && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-3xl rounded-[3rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              <div className="p-10 overflow-y-auto">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-3 text-primary font-bold text-sm uppercase tracking-widest">
                    <Building2 className="w-5 h-5" />
                    {selectedJob.company}
                  </div>
                  <button 
                    onClick={() => setSelectedJob(null)}
                    className="p-2 hover:bg-neutral-50 rounded-full transition-colors"
                  >
                    <XCircle className="w-6 h-6 text-neutral-400" />
                  </button>
                </div>

                <h2 className="text-4xl font-extrabold text-neutral-900 mb-4">{selectedJob.title}</h2>
                
                <div className="flex flex-wrap gap-4 mb-10">
                  <div className="px-4 py-2 bg-neutral-50 rounded-xl border border-neutral-100 flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-neutral-400" />
                    <span className="text-sm font-bold text-neutral-600">{selectedJob.type}</span>
                  </div>
                  <div className="px-4 py-2 bg-neutral-50 rounded-xl border border-neutral-100 flex items-center gap-2">
                    <Filter className="w-4 h-4 text-neutral-400" />
                    <span className="text-sm font-bold text-neutral-600">{selectedJob.location}</span>
                  </div>
                  {selectedJob.salary && (
                    <div className="px-4 py-2 bg-neutral-50 rounded-xl border border-neutral-100 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-neutral-400" />
                      <span className="text-sm font-bold text-neutral-600">{selectedJob.salary}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-8">
                  <div>
                    <h4 className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-4">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.skills_required.split(',').map(skill => (
                        <span key={skill} className="px-4 py-2 bg-primary/5 text-primary text-xs font-bold rounded-xl border border-primary/10">
                          {skill.trim()}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-4">Job Description</h4>
                    <div className="text-neutral-600 leading-relaxed whitespace-pre-wrap">
                      {selectedJob.description}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-10 bg-neutral-50 border-t border-neutral-100 flex items-center justify-between">
                <div className="text-xs text-neutral-400 font-medium">
                  Posted on {new Date(selectedJob.posted_at).toLocaleDateString()}
                </div>
                {userApplications.includes(selectedJob.id) ? (
                  <div className="flex items-center gap-2 text-green-600 font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                    Already Applied
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      handleApply(selectedJob);
                      setSelectedJob(null);
                    }}
                    disabled={applying === selectedJob.id}
                    className="bg-neutral-900 text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-neutral-800 transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
                  >
                    {applying === selectedJob.id ? 'Applying...' : 'Apply for this Position'}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
