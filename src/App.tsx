import { createClient } from '@supabase/supabase-js';
import confetti from 'canvas-confetti';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Sparkles, ArrowDown, ChevronRight, ChevronLeft } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utilities ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Supabase Client ---
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// --- Types ---
interface Card {
  id: number;
  name: string;
  image_url: string;
  rarity: 'Normal' | 'Rare';
  description?: string;
  created_at: string;
}

// --- Components ---

const SparkleBackground = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-ivory">
      <div className="absolute inset-0 opacity-40">
        <div className="absolute top-10 left-1/4 w-2 h-2 bg-[#D4AF37] rounded-full blur-[1px] animate-pulse"></div>
        <div className="absolute bottom-20 right-1/3 w-3 h-3 bg-[#FCE4EC] rounded-full blur-[1px]"></div>
        <div className="absolute top-1/2 right-10 w-2 h-2 bg-[#D4AF37] rounded-full blur-[1px]"></div>
        <div className="absolute bottom-1/4 left-10 w-4 h-4 bg-[#FCE4EC] rounded-full blur-[2px]"></div>
      </div>
      {[...Array(20)].map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-yellow-200 animate-sparkle"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            width: `${Math.random() * 4 + 1}px`,
            height: `${Math.random() * 4 + 1}px`,
            animationDelay: `${Math.random() * 4}s`,
            animationDuration: `${Math.random() * 3 + 3}s`,
            opacity: Math.random() * 0.3 + 0.1
          }}
        />
      ))}
    </div>
  );
};

export default function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Drag logic
  const dragY = useMotionValue(0);
  const DRAG_THRESHOLD = 350;
  const rotateX = useTransform(dragY, [0, DRAG_THRESHOLD], [0, 45]);
  const opacity = useTransform(dragY, [0, DRAG_THRESHOLD], [1, 0.5]);

  useEffect(() => {
    async function fetchCards() {
      try {
        const { data, error } = await supabase
          .from('terbestod_cards')
          .select('*')
          .order('created_at', { ascending: true });

        if (error) throw error;
        
        // Custom sorting: NASA (Galaxy) first
        const sortedData = [...(data || [])].sort((a, b) => {
          if (a.name.toLowerCase().includes('nasa') || a.name.toLowerCase().includes('galaxy')) return -1;
          if (b.name.toLowerCase().includes('nasa') || b.name.toLowerCase().includes('galaxy')) return 1;
          return 0;
        });

        setCards(sortedData);
      } catch (err) {
        console.error('Error fetching cards:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchCards();
  }, []);

  const handleDragEnd = () => {
    if (dragY.get() > DRAG_THRESHOLD) {
      triggerOpening();
    }
  };

  const triggerOpening = () => {
    setIsOpen(true);
    // Gold confetti explosion
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#D4AF37', '#FDFBF0', '#FFD700']
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#D4AF37', '#FDFBF0', '#FFD700']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-ivory font-serif">
        <p className="animate-pulse text-gold text-2xl">Mempersiapkan kejutan...</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex items-center justify-center bg-gray-50 md:py-10">
      <SparkleBackground />

      {/* Main Device-like Container for polished look on all screens */}
      <div className="relative w-full max-w-[450px] md:h-[850px] md:rounded-[48px] md:shadow-2xl md:border-[12px] md:border-[#1a1a1a] bg-white overflow-hidden flex flex-col z-10 transition-all duration-500">
        
        {/* Top bar (visible on mobile-like view) */}
        <div className="hidden md:block absolute top-6 left-1/2 -translate-x-1/2 w-12 h-1 bg-gray-100 rounded-full z-20"></div>

        <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar relative">
          <AnimatePresence mode="wait">
            {!isOpen ? (
              <motion.div
                key="hero"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95, y: 100 }}
                transition={{ duration: 0.8 }}
                className="relative z-10 flex flex-col items-center justify-center min-h-full py-12 px-6 text-center"
              >
                <motion.div 
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="mb-10"
                >
                  <h1 className="font-serif italic text-3xl text-gold tracking-tight mb-1">
                    Selamat Ulang Tahun
                  </h1>
                  <h2 className="font-serif text-5xl font-bold text-[#333] tracking-tighter">
                    Rina
                  </h2>
                  <div className="w-12 h-[2px] bg-gold mx-auto mt-6 opacity-40"></div>
                </motion.div>

                {/* The Pack Area */}
                <div className="relative w-full aspect-[4/5] max-w-[320px] rounded-[32px] bg-gradient-to-br from-[#FCE4EC] to-[#f9d2df] shadow-inner flex items-center justify-center border border-white mb-10">
                  <div className="absolute -top-4 -right-2 text-2xl animate-bounce delay-1000">✨</div>
                  <div className="absolute top-1/4 -left-4 text-xl animate-pulse">🌸</div>
                  
                  <motion.div
                    drag="y"
                    dragConstraints={{ top: 0, bottom: 400 }}
                    dragSnapToOrigin={true}
                    dragElastic={0.2}
                    dragTransition={{ bounceStiffness: 600, bounceDamping: 20 }}
                    style={{ y: dragY, rotateX, opacity }}
                    onDragEnd={handleDragEnd}
                    className="relative w-48 h-64 cursor-grab active:cursor-grabbing z-20 group"
                  >
                    <div className="absolute inset-0 bg-white rounded-2xl shadow-xl border-2 border-dashed border-[#D4AF37] flex flex-col items-center justify-center p-4 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-t from-gold/5 to-transparent pointer-events-none" />
                      <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">🎀</div>
                      <p className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-[#D4AF37] text-center px-2">
                        Collectable Bestod Card
                      </p>
                      <div className="mt-4 flex flex-col items-center gap-1 opacity-40">
                        <ArrowDown className="text-gold w-4 h-4 animate-bounce" />
                      </div>
                    </div>
                  </motion.div>
                </div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.5 }}
                  className="font-sans text-[10px] uppercase tracking-[0.3em] font-bold text-gray-500"
                >
                  Geser ke Bawah untuk Membalik Kartu!
                </motion.p>
              </motion.div>
            ) : (
              <motion.div
                key="collection"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="relative z-10 w-full flex flex-col min-h-full py-12"
              >
                <div className="px-8 mb-10 flex flex-col items-start">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-2">Koleksi Kartu</span>
                  <div className="flex justify-between items-end w-full">
                    <h2 className="font-serif text-4xl text-[#333] font-bold tracking-tighter italic">Unlocked</h2>
                    <span className="text-[12px] font-bold text-gold bg-soft-pink px-3 py-1 rounded-full mb-1">
                      {cards.length} Kartu
                    </span>
                  </div>
                  <div className="w-16 h-[2px] bg-gold mt-4 opacity-40"></div>
                </div>

                {/* Horizontal Slider */}
                <div className="flex overflow-x-auto gap-6 px-8 pb-10 snap-x snap-mandatory scroll-smooth no-scrollbar mask-fade-right">
                  {cards.map((card, idx) => (
                    <motion.div
                      key={card.id}
                      initial={{ opacity: 0, scale: 0.9, x: 30 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="snap-center shrink-0 w-[240px]"
                    >
                      <div className={cn(
                        "relative bg-white rounded-2xl overflow-hidden shadow-lg flex flex-col h-[380px] transition-all",
                        card.rarity === 'Rare' ? "border-2 border-gold gold-glow bg-black" : "border border-gray-100 shadow-sm"
                      )}>
                        {/* Status chip */}
                        <div className="absolute top-4 left-4 z-20">
                          <span className={cn(
                            "text-[8px] font-bold uppercase tracking-widest px-2 py-1 rounded-md",
                            card.rarity === 'Rare' ? "bg-gold text-white" : "bg-gray-100 text-gray-400"
                          )}>
                            {card.rarity}
                          </span>
                        </div>

                        {/* Image Area */}
                        <div className="flex-1 relative overflow-hidden group">
                          {card.image_url ? (
                            <img 
                                src={card.image_url} 
                                alt={card.name} 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover grayscale-[0.2] transition-all duration-700 group-hover:scale-110 group-hover:grayscale-0" 
                              />
                          ) : (
                            <div className="w-full h-full bg-[#f8f8f8] flex items-center justify-center text-4xl">
                              {idx % 2 === 0 ? '🌸' : '🍦'}
                            </div>
                          )}
                          
                          {card.rarity === 'Rare' && (
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                          )}
                        </div>

                        {/* Content */}
                        <div className={cn(
                          "p-5 flex flex-col justify-end",
                          card.rarity === 'Rare' ? "bg-black text-white" : "bg-white text-gray-800"
                        )}>
                          <h3 className="font-serif text-xl font-bold leading-tight mb-1">{card.name}</h3>
                          <p className={cn(
                            "text-[10px] italic leading-relaxed line-clamp-2",
                            card.rarity === 'Rare' ? "text-gold/80" : "text-gray-400"
                          )}>
                            {(() => {
                              const name = card.name.toLowerCase();
                              if (name.includes('galaxy hari rin lahir')) return "Foto yang di upload NASA di hari kamu lahir. Cantik kayak kamu aww 💞";
                              if (name.includes('faiz melet')) return "Wlek 👅";
                              if (name.includes('koleksi ayang rin')) return "Aku juga mw 🥵";
                              if (name.includes('rin pakboi')) return "Era Rin Tamvan 😎";
                              if (name.includes('rin acu marah')) return "Hmph! Rin tida mood 😡";
                              if (name.includes('rin and nick')) return "Fangirl Zootopia 🦊";
                              if (name.includes('rin review ganci')) return "Krincing krincing 🔔";
                              if (name.includes('penampakan rin')) return "IH TAKOTNYE! 😱";
                              if (name.includes('bang pilo pemandangan')) return "Santay dulu ga sih? 🏞️";
                              if (name.includes('ren vtuber idaman')) return "Mau collab ASMR sama aku ga? 🫢";
                              if (name.includes('faiz lebaran')) return "Mon maap lahir batin 🙏";
                              if (name.includes('rin jalan-jalan')) return "Very cutesy! Very Slayyy 🌸";
                              if (name.includes('ilham')) return "Sebelum Icinak Arc 🤓";
                              return card.description || 'Setiap detik bersamamu adalah keajaiban.';
                            })()}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-auto px-8 py-6 text-center">
                  <button 
                    onClick={() => setIsOpen(false)}
                    className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-gold transition-colors flex items-center justify-center gap-2 mx-auto"
                  >
                    <ArrowDown className="w-3 h-3 rotate-180" /> Balik Kartu
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
