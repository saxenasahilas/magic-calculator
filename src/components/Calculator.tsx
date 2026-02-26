import { useState, useEffect } from 'react';
import type { NumberInsight } from '../lib/numberAnalysis';
import { analyzeNumber } from '../lib/numberAnalysis';
import {
    Delete,
    Trash2,
    Equal,
    Plus,
    Minus,
    X,
    Divide,
    Sparkles,
    Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export default function Calculator() {
    const [display, setDisplay] = useState('0');
    const [formula, setFormula] = useState('');
    const [insights, setInsights] = useState<NumberInsight[]>([]);
    const [showTooltip, setShowTooltip] = useState(false);
    const [particles, setParticles] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

    const spawnParticles = (e: React.MouseEvent) => {
        const parentRect = e.currentTarget.parentElement?.closest('.glass-panel')?.getBoundingClientRect();

        if (!parentRect) return;

        const x = e.clientX - parentRect.left;
        const y = e.clientY - parentRect.top;

        const newParticles = Array.from({ length: 12 }).map((_, i) => ({
            id: Math.random() + i,
            x: x,
            y: y,
            color: Math.random() > 0.5 ? '#818cf8' : '#c084fc'
        }));
        setParticles(prev => [...prev, ...newParticles].slice(-40));
        setTimeout(() => {
            setParticles(prev => prev.filter(p => !newParticles.find(np => np.id === p.id)));
        }, 800);
    };

    // Close tooltip on click outside
    useEffect(() => {
        if (!showTooltip) return;
        const handleOutsideClick = () => setShowTooltip(false);
        window.addEventListener('click', handleOutsideClick);
        return () => window.removeEventListener('click', handleOutsideClick);
    }, [showTooltip]);

    // Real-time Magic Insights
    useEffect(() => {
        let numericValue = NaN;

        try {
            const fullFormula = formula + display;
            // Only attempt eval if there's an operator or it's a valid non-zero sequence
            if (fullFormula.trim() !== '' && display !== 'Error') {
                const sanitizedFormula = fullFormula.replace(/×/g, '*').replace(/÷/g, '/');
                const result = new Function(`return ${sanitizedFormula}`)();
                if (typeof result === 'number' && isFinite(result)) {
                    numericValue = result;
                }
            }
        } catch (e) {
            // Incomplete formula fallback (e.g., "5 + ")
            if (display !== '0' && display !== 'Error') {
                numericValue = Number(display);
            }
        }

        if (!isNaN(numericValue) && numericValue !== 0) {
            setInsights(analyzeNumber(numericValue));
        } else {
            setInsights([]);
        }
    }, [display, formula]);


    const handleNumber = (num: string) => {
        setDisplay(prev => {
            if (prev === '0' && num !== '.') return num;
            if (num === '.' && prev.includes('.')) return prev;
            return prev + num;
        });
    };

    const handleOperator = (op: string) => {
        if (display === 'Error') return;
        setFormula(prev => prev + display + ' ' + op + ' ');
        setDisplay('0');
    };

    const clear = () => {
        setDisplay('0');
        setFormula('');
        setInsights([]);
    };

    const backspace = () => {
        setDisplay(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    };

    const calculate = () => {
        try {
            const fullFormula = formula + display;
            if (!fullFormula || fullFormula.trim() === display) return;

            const sanitizedFormula = fullFormula.replace(/×/g, '*').replace(/÷/g, '/');
            const result = new Function(`return ${sanitizedFormula}`)();

            if (result === undefined || result === null || isNaN(result) || !isFinite(result)) {
                setDisplay('Error');
                setFormula('');
                return;
            }

            const roundedResult = Number(result.toFixed(10)).toString();
            const finalDisplay = roundedResult.replace(/\.?0+$/, '');

            setDisplay(finalDisplay);
            setFormula('');
        } catch (error) {
            setDisplay('Error');
            setFormula('');
        }
    };

    const buttons = [
        { label: 'C', action: clear, type: 'action', icon: <Trash2 size={24} />, className: "text-red-400" },
        { label: 'DEL', action: backspace, type: 'action', icon: <Delete size={24} />, className: "text-amber-400" },
        { label: '%', action: () => handleOperator('/100'), type: 'action', className: "text-indigo-400" },
        { label: '÷', action: () => handleOperator('/'), type: 'operator', icon: <Divide size={28} /> },
        { label: '7', action: () => handleNumber('7'), type: 'number' },
        { label: '8', action: () => handleNumber('8'), type: 'number' },
        { label: '9', action: () => handleNumber('9'), type: 'number' },
        { label: '×', action: () => handleOperator('*'), type: 'operator', icon: <X size={28} /> },
        { label: '4', action: () => handleNumber('4'), type: 'number' },
        { label: '5', action: () => handleNumber('5'), type: 'number' },
        { label: '6', action: () => handleNumber('6'), type: 'number' },
        { label: '−', action: () => handleOperator('-'), type: 'operator', icon: <Minus size={28} /> },
        { label: '1', action: () => handleNumber('1'), type: 'number' },
        { label: '2', action: () => handleNumber('2'), type: 'number' },
        { label: '3', action: () => handleNumber('3'), type: 'number' },
        { label: '+', action: () => handleOperator('+'), type: 'operator', icon: <Plus size={28} /> },
        { label: '.', action: () => handleNumber('.'), type: 'number' },
        { label: '0', action: () => handleNumber('0'), type: 'number' },
        { label: '=', action: calculate, type: 'equal', icon: <Equal size={32} />, className: 'col-span-2' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel w-full max-w-[400px] rounded-[3rem] p-8 pb-10 flex flex-col shadow-2xl relative"
        >
            {/* Decorative Glow */}
            <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-indigo-600/20 blur-[100px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-purple-600/20 blur-[100px] rounded-full pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between mb-16 relative z-10">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                        <Sparkles className="text-indigo-400" size={20} />
                    </div>
                    <span className="font-bold text-lg tracking-tight text-white/90">Magic Calc</span>
                </div>
                <div className="relative">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowTooltip(!showTooltip);
                            spawnParticles(e);
                        }}
                        className="w-12 h-12 -mr-1 rounded-full flex items-center justify-center hover:bg-white/10 active:bg-white/20 transition-all z-50 pointer-events-auto"
                    >
                        <Info size={24} className={cn("transition-colors", showTooltip ? "text-indigo-400" : "text-white/40")} />
                    </button>

                    <AnimatePresence>
                        {showTooltip && (
                            <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                className="absolute right-0 top-12 w-64 p-4 rounded-2xl bg-[#1A1A2E]/90 border border-white/10 shadow-2xl backdrop-blur-xl z-50 pointer-events-none"
                            >
                                <div className="text-indigo-400 font-bold mb-1 flex items-center gap-2 text-sm">
                                    <Sparkles size={14} />
                                    The Magic
                                </div>
                                <p className="text-white/60 text-xs leading-relaxed">
                                    Magic Calculator analyzes your formulas in real-time to find mathematical properties and <span className="text-white/90 font-medium">Magic Pairs</span> (consecutive products).
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Display Area */}
            <div className="mb-12 relative z-10 min-h-[120px] flex flex-col justify-end">
                <div className="text-right min-h-[1.5rem] mb-2 overflow-hidden">
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={formula}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="text-white/30 text-xl font-medium tracking-wide whitespace-nowrap"
                        >
                            {formula}
                        </motion.span>
                    </AnimatePresence>
                </div>
                <div className="text-right flex flex-col items-end">
                    <motion.div
                        key={display}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-7xl font-bold tracking-tighter text-white truncate w-full"
                    >
                        {display}
                    </motion.div>

                    {/* Subscript Insights */}
                    <div className="min-h-[1.5rem] mt-1">
                        <AnimatePresence>
                            {insights.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="text-indigo-400 text-sm font-semibold tracking-tight italic"
                                >
                                    ({insights.map(i => i.value).join(', ')})
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            {/* Numpad */}
            <div className="grid grid-cols-4 gap-4 relative z-10">
                {buttons.map((btn, idx) => (
                    <motion.button
                        key={idx}
                        onClick={(e) => {
                            spawnParticles(e);
                            btn.action();
                        }}
                        whileHover={{ scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.1)" }}
                        whileTap={{ scale: 0.94, filter: "brightness(1.2)" }}
                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        className={cn(
                            "h-16 sm:h-20 rounded-[2rem] flex items-center justify-center text-2xl font-semibold glass-btn outline-none ring-0",
                            btn.type === 'operator' && "btn-secondary text-indigo-400",
                            btn.type === 'equal' && "btn-primary text-white text-3xl",
                            btn.className
                        )}
                    >
                        {btn.icon || btn.label}
                    </motion.button>
                ))}
            </div>

            {/* Footer Indicator */}
            <div className="mt-8 flex justify-center">
                <div className="w-24 h-1 bg-white/10 rounded-full" />
            </div>

            {/* Glitter Effect Overlay */}
            <div className="absolute inset-0 pointer-events-none z-[100] overflow-visible">
                <AnimatePresence>
                    {particles.map(particle => (
                        <motion.div
                            key={particle.id}
                            initial={{
                                opacity: 1,
                                scale: 0.5,
                                x: particle.x,
                                y: particle.y
                            }}
                            animate={{
                                opacity: 0,
                                scale: 1.5,
                                x: particle.x + (Math.random() - 0.5) * 200,
                                y: particle.y + (Math.random() - 0.5) * 200,
                                rotate: Math.random() * 360
                            }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className="absolute w-1.5 h-1.5 rounded-full blur-[0.5px]"
                            style={{
                                backgroundColor: particle.color,
                                boxShadow: `0 0 10px ${particle.color}`
                            }}
                        />
                    ))}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}
