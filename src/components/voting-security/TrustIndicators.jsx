import { Shield, Lock, Eye, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const indicators = [
  {
    icon: <Lock className="w-5 h-5 text-blue-500" />,
    title: "Encrypted Voting",
    description: "Your vote is secured with end-to-end encryption."
  },
  {
    icon: <Shield className="w-5 h-5 text-blue-500" />,
    title: "One Student, One Vote",
    description: "Cryptographic proofs ensure unique submissions."
  },
  {
    icon: <CheckCircle className="w-5 h-5 text-blue-500" />,
    title: "Verified Student",
    description: "Multi-factor verification keeps the election fair."
  },
  {
    icon: <Eye className="w-5 h-5 text-blue-500" />,
    title: "Transparent Results",
    description: "Auditable and tamper-proof tallying."
  }
];

export function TrustIndicators() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
      {indicators.map((item, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: index * 0.1 }}
          className="p-4 rounded-xl bg-white/50 backdrop-blur-sm border border-slate-200/50 flex flex-col items-center text-center space-y-2 hover:bg-white/80 transition-colors"
        >
          <div className="p-3 bg-blue-50 rounded-full">{item.icon}</div>
          <h4 className="font-semibold text-slate-800 text-sm">{item.title}</h4>
          <p className="text-xs text-slate-500 leading-relaxed">{item.description}</p>
        </motion.div>
      ))}
    </div>
  );
}
