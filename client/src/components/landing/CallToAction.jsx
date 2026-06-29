import { Rocket, Trophy, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function CallToAction() {
  return (
    <section className="relative overflow-hidden" style={{ paddingTop: '150px', paddingBottom: '150px' }}>
      <div className="absolute inset-0 bg-linear-to-b from-bg-primary via-bg-secondary/40 to-bg-primary z-0" />
      
      <div className="max-w-[1600px] mx-auto px-6 md:px-12 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="glass-card rounded-[40px] p-12 md:p-24 text-center max-w-6xl mx-auto relative overflow-hidden shadow-2xl"
        >
          <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-primary/20 blur-[120px]" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-secondary/20 blur-[120px]" />
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-20 h-20 rounded-[24px] bg-white flex items-center justify-center mb-10 shadow-[0_0_50px_rgba(255,255,255,0.2)]">
              <Rocket size={36} className="text-bg-primary" />
            </div>
            
            <h2 className="font-heading text-5xl md:text-7xl font-black mb-6 text-white tracking-tighter uppercase drop-shadow-lg">
              Ready to Host Your <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary">Tournament?</span>
            </h2>
            
            <p className="text-text-secondary text-xl mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
              BOTSQUAD WAR makes it incredibly easy to manage seasons, track results, and showcase winners. Elevate your esports organization to the next level today.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center w-full sm:w-auto">
              <Link to="/admin/login" className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl font-heading font-black uppercase tracking-widest text-base bg-white text-bg-primary hover:bg-primary hover:text-white transition-all duration-300 shadow-[0_10px_30px_rgba(255,255,255,0.1)] hover:shadow-[0_10px_40px_rgba(255,107,0,0.4)] no-underline group hover:-translate-y-1">
                <Trophy size={20} /> Get Started Now
                <ArrowRight size={20} className="opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
              </Link>
              <a href="#seasons" className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-10 py-5 rounded-2xl font-heading font-black uppercase tracking-widest text-base bg-bg-tertiary text-white border border-glass-border hover:border-white/30 hover:bg-white/[0.05] transition-all duration-300 shadow-sm no-underline hover:-translate-y-1">
                Explore Features
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
