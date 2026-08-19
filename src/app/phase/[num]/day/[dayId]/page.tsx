import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import DayEvaluationForm from "./DayEvaluationForm";

export default async function DayPage({ params }: { params: Promise<{ num: string, dayId: string }> }) {
  const resolvedParams = await params;
  const phaseNum = parseInt(resolvedParams.num);
  const dayId = resolvedParams.dayId;

  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const day = await prisma.day.findUnique({
    where: { id: dayId },
    include: { tasks: true, progress: true }
  });

  if (!day || day.progress.userId !== session.user.id || day.locked) {
    redirect(`/phase/${phaseNum}`);
  }

  return (
    <div className="w-full max-w-4xl p-4 md:p-8 flex flex-col gap-8 my-8">
      <header className="flex items-center gap-6 border-b-2 border-black pb-6">
        <Link href={`/phase/${phaseNum}`} className="p-2 border border-black hover:bg-black hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold tracking-widest uppercase">
            EVALUATION: DAY {day.dayNumber.toString().padStart(3, '0')}
          </h1>
          <p className="text-gray-500 font-mono text-sm mt-1 uppercase tracking-widest font-bold">
            Execute honest assessment.
          </p>
        </div>
      </header>

      <div className="bg-gray-100 border border-gray-300 p-4 text-xs font-bold tracking-widest uppercase mb-4">
        <p>PENALTY SYSTEM ACTIVE:</p>
        <ul className="list-disc pl-6 mt-2 flex flex-col gap-1 text-gray-600">
          <li>SCORE &lt; 90: -5 PTS</li>
          <li>SCORE &lt; 80: -15 PTS</li>
          <li>SCORE &lt; 70: -50 PTS</li>
          <li>SCORE = 100: +5 PTS</li>
          <li>ALL 100s: +10 PTS PER TASK</li>
        </ul>
      </div>

      <DayEvaluationForm 
        tasks={day.tasks} 
        dayId={day.id} 
        progressId={day.progress.id} 
        phaseNum={phaseNum} 
      />
    </div>
  );
}
