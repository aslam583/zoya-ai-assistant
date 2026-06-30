import React, { useState } from 'react';
import { X, FileText, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generatePDF } from '../utils/pdfUtils';

interface SalarySlipModalProps {
  onClose: () => void;
}

export default function SalarySlipModal({ onClose }: SalarySlipModalProps) {
  const [data, setData] = useState({
    employeeName: '',
    employeeId: '',
    monthYear: '',
    basicSalary: 0,
    allowances: 0,
    deductions: 0,
    designation: ''
  });

  const handleGenerate = () => {
    generatePDF("Salary Slip - " + (data.monthYear || "Custom"), "", "salary_slip", data);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-white font-bold">Salary Slip Generator</h3>
              <p className="text-zinc-400 text-xs text-balance">Custom Document Setup</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          <div className="space-y-2">
            <label className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Employee Name</label>
            <input 
              type="text" 
              value={data.employeeName}
              onChange={(e) => setData({...data, employeeName: e.target.value})}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 transition-colors outline-none"
              placeholder="e.g. Aslam Laskar"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-bold">ID</label>
              <input 
                type="text" 
                value={data.employeeId}
                onChange={(e) => setData({...data, employeeId: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none"
                placeholder="EMP-101"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Month</label>
              <input 
                type="text" 
                value={data.monthYear}
                onChange={(e) => setData({...data, monthYear: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none"
                placeholder="May 2026"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs text-zinc-500 uppercase tracking-wider font-bold">Designation</label>
            <input 
              type="text" 
              value={data.designation}
              onChange={(e) => setData({...data, designation: e.target.value})}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-blue-500 outline-none"
              placeholder="Lead AI Architect"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
             <div className="space-y-2">
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-bold text-[10px]">Basic</label>
              <input 
                type="number" 
                value={data.basicSalary}
                onChange={(e) => setData({...data, basicSalary: Number(e.target.value)})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-2 py-3 text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-bold text-[10px]">Allow.</label>
              <input 
                type="number" 
                value={data.allowances}
                onChange={(e) => setData({...data, allowances: Number(e.target.value)})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-2 py-3 text-white focus:border-blue-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs text-zinc-500 uppercase tracking-wider font-bold text-[10px]">Deduct.</label>
              <input 
                type="number" 
                value={data.deductions}
                onChange={(e) => setData({...data, deductions: Number(e.target.value)})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-2 py-3 text-white focus:border-red-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="p-6 bg-zinc-800/50 flex gap-3">
          <button 
            onClick={onClose}
            className="flex-1 py-3 text-sm font-bold text-zinc-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleGenerate}
            className="flex-[2] py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all active:scale-95"
          >
            <Download size={18} />
            Generate PDF
          </button>
        </div>
      </motion.div>
    </div>
  );
}
