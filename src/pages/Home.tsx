import { Link } from 'react-router-dom';
import { Briefcase, Building2, Users, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="py-20 text-center">
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-5xl font-extrabold text-neutral-900 mb-6 leading-tight"
        >
          Find Your Next <span className="text-primary italic">Career Move</span>
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-neutral-600 mb-10 max-w-2xl mx-auto"
        >
          Connecting talented students with top-tier internships and job opportunities. 
          Start your journey with us today.
        </motion.p>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-4"
        >
          <Link 
            to="/jobs" 
            className="bg-neutral-900 text-white px-8 py-3 rounded-xl font-bold text-lg hover:bg-neutral-800 transition-all shadow-lg hover:shadow-xl"
          >
            Browse Jobs
          </Link>
          <Link 
            to="/login" 
            className="bg-white text-neutral-900 px-8 py-3 rounded-xl font-bold text-lg border border-neutral-200 hover:bg-neutral-50 transition-all"
          >
            Get Started
          </Link>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-6">
            <Briefcase className="text-blue-600 w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Curated Listings</h3>
          <p className="text-neutral-600">
            Hand-picked internships and jobs from top companies across various industries.
          </p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center mb-6">
            <CheckCircle2 className="text-green-600 w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">Easy Application</h3>
          <p className="text-neutral-600">
            Apply to multiple positions with just a few clicks. Track your status in real-time.
          </p>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-neutral-100 shadow-sm hover:shadow-md transition-all">
          <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center mb-6">
            <Building2 className="text-purple-600 w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-3">For Companies</h3>
          <p className="text-neutral-600">
            Post jobs and manage applications through a dedicated admin dashboard.
          </p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-neutral-900 rounded-[3rem] text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full -mr-32 -mt-32"></div>
        <div className="container mx-auto px-12 grid grid-cols-1 md:grid-cols-3 gap-12 text-center relative z-10">
          <div>
            <div className="text-5xl font-bold mb-2">500+</div>
            <div className="text-neutral-400 font-medium uppercase tracking-widest text-sm">Active Jobs</div>
          </div>
          <div>
            <div className="text-5xl font-bold mb-2">10k+</div>
            <div className="text-neutral-400 font-medium uppercase tracking-widest text-sm">Students</div>
          </div>
          <div>
            <div className="text-5xl font-bold mb-2">200+</div>
            <div className="text-neutral-400 font-medium uppercase tracking-widest text-sm">Companies</div>
          </div>
        </div>
      </section>
    </div>
  );
}
