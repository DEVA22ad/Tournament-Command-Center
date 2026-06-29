import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Fingerprint, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminLogin() {
  const [creds, setCreds] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();

  // Track mouse for dynamic background glow
  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePosition({
        x: e.clientX,
        y: e.clientY,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Simulate complex authentication process for a premium feel
    setTimeout(() => {
      if (creds.username === 'admin' && creds.password === 'botsquad2024') {
        localStorage.setItem('botsquad_admin', 'true');
        navigate('/admin/dashboard');
      } else {
        setError('Authentication Failed. Access Denied.');
        setLoading(false);
      }
    }, 1200);
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#030406] overflow-hidden font-body text-white selection:bg-[#FF6B00]/30">
      
      {/* Dynamic Mouse Glow */}
      <motion.div 
        className="absolute w-[800px] h-[800px] rounded-full pointer-events-none opacity-20 blur-[120px]"
        animate={{
          x: mousePosition.x - 400,
          y: mousePosition.y - 400,
        }}
        transition={{ type: "tween", ease: "backOut", duration: 2 }}
        style={{
          background: 'radial-gradient(circle, #FF6B00 0%, #7B61FF 100%)'
        }}
      />

      {/* Abstract Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#FF6B00]/10 blur-[150px] pointer-events-none mix-blend-screen animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-[#7B61FF]/10 blur-[150px] pointer-events-none mix-blend-screen" style={{ animation: 'pulse 4s infinite alternate-reverse' }}></div>

      {/* Main Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative z-10 w-full max-w-[500px] px-[24px]"
      >
        {/* The floating interface */}
        <div className="relative rounded-[32px] bg-white/[0.02] backdrop-blur-3xl border border-white/5 p-[48px] sm:p-[72px] shadow-[0_30px_100px_rgba(0,0,0,0.8)]">
          
          {/* Top Edge Highlight */}
          <div className="absolute top-0 left-[20%] right-[20%] h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>

          {/* Logo / Icon Area */}
          <div className="flex justify-center mb-[40px]">
            <div className="relative w-[80px] h-[80px] rounded-[24px] bg-white/[0.03] border border-white/10 flex items-center justify-center overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-[#FF6B00]/20 to-[#7B61FF]/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <Fingerprint size={36} className="text-[#FF6B00] drop-shadow-[0_0_15px_rgba(255,107,0,0.5)]" />
            </div>
          </div>

          <div className="text-center mb-[48px]">
            <h1 className="font-heading font-black text-[28px] tracking-[0.15em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-[8px]">
              System Access
            </h1>
            <p className="text-gray-500 text-[12px] tracking-[0.2em] uppercase font-bold">
              Botsquad War Command
            </p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-[36px]">
            
            {/* Premium Dark Glass Input 1 */}
            <div className="flex flex-col gap-[8px]">
              <label className="text-gray-400 text-[11px] tracking-widest uppercase font-bold pl-[4px]">
                Admin ID
              </label>
              <div className="relative flex items-center bg-white/[0.02] border border-transparent rounded-2xl overflow-hidden focus-within:border-[#FF6B00] focus-within:bg-white/[0.05] focus-within:shadow-[0_0_15px_rgba(255,107,0,0.2)] transition-all duration-300">
                <input 
                  type="text" 
                  value={creds.username}
                  onChange={e => setCreds({...creds, username: e.target.value})}
                  className="w-full bg-transparent py-[16px] px-[20px] text-white text-[15px] focus:outline-none placeholder-gray-600"
                  placeholder="Enter Admin ID"
                  required
                />
              </div>
            </div>

            {/* Premium Dark Glass Input 2 */}
            <div className="flex flex-col gap-[8px]">
              <label className="text-gray-400 text-[11px] tracking-widest uppercase font-bold pl-[4px]">
                Security Key
              </label>
              <div className="relative flex items-center bg-white/[0.02] border border-transparent rounded-2xl overflow-hidden focus-within:border-[#7B61FF] focus-within:bg-white/[0.05] focus-within:shadow-[0_0_15px_rgba(123,97,255,0.2)] transition-all duration-300">
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={creds.password}
                  onChange={e => setCreds({...creds, password: e.target.value})}
                  className="w-full bg-transparent py-[16px] pl-[20px] pr-[56px] text-white text-[15px] focus:outline-none placeholder-gray-600 tracking-widest"
                  placeholder="••••••••••••"
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-[20px] text-gray-500 hover:text-white transition-colors"
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-[#ff3333] text-[12px] tracking-wide text-center font-bold uppercase drop-shadow-[0_0_10px_rgba(255,51,51,0.5)]"
              >
                {error}
              </motion.div>
            )}

            {/* Futuristic Authenticate Button */}
            <button 
              type="submit" 
              disabled={loading}
              className="relative w-full h-[60px] mt-[8px] overflow-hidden rounded-full group disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,107,0,0.3)] hover:shadow-[0_0_30px_rgba(123,97,255,0.5)] transition-shadow duration-300"
            >
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-[#FF6B00] via-[#7B61FF] to-[#FF6B00] bg-[length:200%_auto]"
                animate={{ backgroundPosition: ['0% center', '200% center'] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              />
              
              <div className="relative h-full flex items-center justify-center gap-[12px] text-white font-bold text-[14px] tracking-[0.2em] uppercase">
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-[20px] h-[20px] border-[2px] border-white/30 border-t-white rounded-full"
                  />
                ) : (
                  <>
                    <span>Authenticate</span> 
                    <ChevronRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </div>
            </button>
          </form>

        </div>
        
      </motion.div>
    </div>
  );
}
