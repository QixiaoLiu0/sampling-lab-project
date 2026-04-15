import { useNavigate } from 'react-router';
import { Droplet, Users, Shield, Crown } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import PageTransition from '../components/PageTransition';
import AnimatedButton from '../components/AnimatedButton';
import logo from 'figma:asset/04cac48b91ab9b2d435c0917d966f9e152f2342a.png';

export default function LoginSelectionPage() {
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<string>('staff');

  const loginOptions = [
    {
      role: 'staff',
      title: 'Staff Login',
      description: 'View samples and test results',
      icon: Users,
      borderColor: 'border-yellow-500/60',
    },
    {
      role: 'admin',
      title: 'Admin Login',
      description: 'Full access to manage samples and edit results',
      icon: Shield,
      borderColor: 'border-gray-600',
    },
    {
      role: 'superadmin',
      title: 'Super Admin Login',
      description: 'Complete system access and user management',
      icon: Crown,
      borderColor: 'border-gray-600',
    }
  ];

  const handleContinue = () => {
    navigate(`/login/${selectedRole}`);
  };

  return (
    <PageTransition>
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#e1e4eb]">
        <div className="w-full max-w-6xl bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border-8 border-gray-400">
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-[680px]">
            
            {/* Left Side */}
            <div className="bg-[#c0d0df] p-6 flex flex-col relative">
              {/* Header */}
              <div className="flex items-center gap-3 mb-16">
                <div className="bg-blue-600 p-4 rounded-full">
                  <Droplet className="w-10 h-10 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">WATER SAMPLING LAB</h1>
                  <p className="text-slate-700 text-base mt-1">Select laboratory access portal.</p>
                </div>
              </div>

              {/* Center Logo and ARIS */}
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <img 
                    src={logo} 
                    alt="ARIS Logo" 
                    className="w-72 h-auto mx-auto mb-2"
                    style={{ mixBlendMode: 'multiply' }}
                  />
                  <h2 className="text-7xl font-bold text-slate-900 tracking-wide">ARIS</h2>
                </div>
              </div>
            </div>

            {/* Right Side */}
            <div className="bg-[#262835] p-6 flex flex-col">
              
              {/* Login Cards */}
              <div className="flex-1 space-y-5 pt-4">
                {loginOptions.map((option) => {
                  const Icon = option.icon;
                  const isSelected = selectedRole === option.role;
                  
                  return (
                    <motion.button
                      key={option.role}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedRole(option.role)}
                      className={`w-full flex items-center gap-5 p-6 border-2 rounded-2xl transition-all duration-200 text-left ${
                        isSelected
                          ? 'border-yellow-500 bg-slate-700/60'
                          : 'border-gray-600 bg-slate-800/40 hover:border-gray-500'
                      }`}
                    >
                      <div className={`p-5 rounded-xl border-2 ${
                        isSelected ? 'border-gray-500' : 'border-gray-600'
                      } bg-slate-800`}>
                        <Icon className={`w-12 h-12 ${
                          option.role === 'staff' ? 'text-cyan-400' :
                          option.role === 'admin' ? 'text-blue-400' :
                          'text-purple-400'
                        }`} />
                      </div>
                      <div className="flex-1">
                        {isSelected && (
                          <p className="text-sm text-yellow-500 font-medium mb-1">(active)</p>
                        )}
                        <h3 className="font-bold text-yellow-400 text-2xl mb-2">{option.title}</h3>
                        <p className="text-gray-400 text-base leading-relaxed">{option.description}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="flex items-end justify-between mt-4 pt-3">
                <div className="text-sm">
                  <p className="text-yellow-400">Not finding your specific login?</p>
                  <p className="text-slate-400">Add another account type</p>
                  <p className="text-slate-500 text-xs">(Admin required).</p>
                </div>
                
                <button
                  onClick={handleContinue}
                  className="bg-slate-600 hover:bg-slate-500 text-white font-semibold px-10 py-3 rounded-xl transition flex items-center gap-2 self-end"
                >
                  Continue
                  <span className="text-lg">›</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </PageTransition>
  );
}