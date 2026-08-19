import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import PhaseOneCalendar from "./PhaseOneCalendar";
import PhaseTwoDashboard from "./PhaseTwoDashboard";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function PhasePage({ params }: { params: Promise<{ num: string }> }) {
  const resolvedParams = await params;
  const phaseNum = parseInt(resolvedParams.num);
  
  if (isNaN(phaseNum) || phaseNum < 1 || phaseNum > 7) {
    redirect("/");
  }

  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const progress = await prisma.progress.findUnique({
    where: { userId: session.user.id },
    include: {
      days: {
        include: { tasks: true },
        orderBy: { dayNumber: "asc" }
      }
    }
  });

  if (!progress) {
    redirect("/");
  }

  // If user tries to access a phase they haven't unlocked
  if (phaseNum > progress.currentPhase) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 gap-6 text-center">
        <h1 className="text-4xl font-extrabold tracking-widest text-gray-300">LOCKED</h1>
        <p className="text-gray-500 uppercase tracking-widest max-w-md">
          You must complete Phase {phaseNum - 1} before entering this space. The next action is mandatory.
        </p>
        <Link href="/" className="clinical-btn p-4 font-bold uppercase mt-8 flex items-center gap-2">
          <ArrowLeft size={16} /> Return to Protocol
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl p-4 md:p-8 flex flex-col gap-8 my-8">
      <header className="flex items-center gap-6">
        <Link href="/" className="clinical-btn p-3 text-gray-500 hover:text-black transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-widest uppercase">
            Phase {phaseNum}
          </h1>
          <p className="text-gray-500 font-mono text-sm mt-1">
            {phaseNum === 1 && "Foundation - 14 Days"}
            {phaseNum === 2 && "Attention - 7 Days"}
            {phaseNum > 2 && "Awaiting Initialization"}
          </p>
        </div>
      </header>

      {phaseNum === 1 && (
        <PhaseOneCalendar 
          days={progress.days.filter(d => d.dayNumber >= 1 && d.dayNumber <= 14)} 
          phaseNum={1} 
        />
      )}

      {phaseNum === 2 && (
        <PhaseTwoDashboard 
          days={progress.days.filter(d => d.dayNumber >= 15 && d.dayNumber <= 21)} 
          progressId={progress.id} 
          phaseNum={2}
        />
      )}

      {phaseNum > 2 && (
        <div className="clinical-box p-12 text-center flex flex-col items-center justify-center h-64 border border-black">
          <h2 className="text-2xl font-bold text-gray-400 tracking-widest uppercase mb-4">
            Under Construction
          </h2>
          <p className="text-gray-500">
            This phase's protocol will be revealed soon.
          </p>
        </div>
      )}
    </div>
  );
}
