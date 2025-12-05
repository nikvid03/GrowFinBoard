import { Header } from '@/components/layout/Header';
import { DashboardGrid } from '@/components/dashboard/DashboardGrid';
import { useStore } from '@/store/useStore';
import { useEffect } from 'react';
import generatedImage from '@assets/generated_images/abstract_digital_finance_background.png';

export default function Home() {
  const { theme } = useStore();

  useEffect(() => {
    // Initialize theme
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative">
      {/* Abstract Background */}
      <div className="fixed inset-0 z-0 opacity-5 pointer-events-none">
        <img 
          src={generatedImage} 
          alt="" 
          className="w-full h-full object-cover grayscale"
        />
        <div className="absolute inset-0 bg-background/80 mix-blend-overlay" />
      </div>

      <Header />
      
      <main className="flex-1 container py-6 relative z-10">
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight">Market Overview</h2>
          <p className="text-muted-foreground mt-1">
            Real-time market data and portfolio performance analytics.
          </p>
        </div>
        
        <DashboardGrid />
      </main>
    </div>
  );
}
