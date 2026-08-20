import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { getRandomQuote } from "@/lib/quotes";

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const progress = await prisma.progress.findUnique({
    where: { userId: session.user.id },
    include: {
      days: {
        include: { tasks: true }
      }
    }
  });

  if (!progress) {
    return (
      <div className="flex flex-col items-center justify-center h-screen gap-4">
        <div className="font-bold tracking-widest uppercase">SYSTEM ERROR: PROTOCOL NOT INITIALIZED.</div>
        <form action={async () => { "use server"; await signOut(); }}>
          <button type="submit" className="p-2 border border-black hover:bg-black hover:text-white transition-colors text-xs font-bold tracking-widest uppercase">
            Terminate Corrupted Session
          </button>
        </form>
      </div>
    );
  }

  // Calculate Adherence
  let evaluatedTasks = 0;
  let totalScore = 0;
  progress.days.forEach(day => {
    if (day.locked) {
      day.tasks.forEach(task => {
        evaluatedTasks++;
        if (task.score !== null) totalScore += task.score;
      });
    }
  });
  
  const adherence = evaluatedTasks === 0 ? 100 : Math.round(totalScore / evaluatedTasks);

  // Find current day (first day that is not locked)
  let currentDay = 1;
  const sortedDays = [...progress.days].sort((a, b) => a.dayNumber - b.dayNumber);
  for (const day of sortedDays) {
    if (!day.locked) {
      currentDay = day.dayNumber;
      break;
    }
  }
  if (sortedDays.every(d => d.locked)) {
    currentDay = sortedDays[sortedDays.length - 1].dayNumber;
  }

  const phases = [
    { num: 1, title: "OBEDIENCE", desc: "Follow your own instructions." },
    { num: 2, title: "ATTENTION", desc: "Control where your attention goes." },
    { num: 3, title: "IMPULSE CONTROL", desc: "Experience an urge without automatically obeying it." },
    { num: 4, title: "EMOTIONAL CONTROL", desc: "Emotion can exist. Behavior doesn't change." },
    { num: 5, title: "PRESSURE", desc: "Perform while uncomfortable." },
    { num: 6, title: "ADAPTABILITY", desc: "Perform when the environment changes." },
    { num: 7, title: "STRESS TEST", desc: "Total execution failure threshold." },
  ];

  const quote = getRandomQuote();

  return (
    <div className="w-full max-w-3xl p-6 md:p-12 flex flex-col gap-12 my-8 relative">
      <div className="absolute top-0 right-0 p-4 flex gap-4">
        <form
          action={async () => {
            "use server";
            await signOut();
          }}
        >
          <button type="submit" className="p-2 border border-black hover:bg-black hover:text-white transition-colors text-xs font-bold tracking-widest uppercase">
            Terminate Session
          </button>
        </form>
      </div>

      <header className="flex flex-col gap-6 text-left mt-12 border-b-2 border-black pb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter uppercase">
          Discipline Protocol
        </h1>
        <p className="font-bold tracking-widest uppercase text-sm">
          *Your decisions are commands.*
        </p>
      </header>

      <div className="flex flex-col gap-2">
        <div className="text-6xl font-bold tracking-tighter">
          DAY {currentDay.toString().padStart(3, '0')}
        </div>
        <div className="text-2xl font-bold tracking-widest">
          ADHERENCE — {adherence} PTS
        </div>
        <div className="mt-4 font-bold tracking-widest text-sm border-l-4 border-black pl-4">
          WAKE → WORK → TRAIN → CREATE → SLEEP
        </div>
      </div>

      <div className="border-t border-black pt-8">
        <p className="italic text-sm text-gray-500 mb-8 border-l border-gray-300 pl-4 font-bold tracking-widest">
          "{quote.text}"<br/>
          — {quote.author}
        </p>

        <div className="flex flex-col">
          <div className="flex text-xs font-bold tracking-widest uppercase border-b-2 border-black pb-2 mb-4 text-gray-500">
            <div className="w-16">Phase</div>
            <div className="flex-1">Objective</div>
            <div className="w-24 text-right">Status</div>
          </div>
          
          {phases.map((phase) => {
            const isUnlocked = progress.currentPhase >= phase.num;
            const isCurrent = progress.currentPhase === phase.num;
            const statusText = isCurrent ? "ACTIVE" : (isUnlocked ? "CLEARED" : "LOCKED");
            
            return (
              <Link
                key={phase.num}
                href={isUnlocked ? `/phase/${phase.num}` : "#"}
                className={`flex items-center py-4 border-b border-gray-200 transition-colors ${
                  isUnlocked ? "hover:bg-gray-100 cursor-pointer" : "opacity-40 cursor-not-allowed"
                } ${isCurrent ? "bg-black text-white hover:bg-black" : ""}`}
              >
                <div className="w-16 font-bold pl-2">
                  {phase.num.toString().padStart(2, '0')}
                </div>
                <div className="flex-1 pr-4">
                  <div className="font-bold tracking-widest uppercase text-sm">{phase.title}</div>
                  <div className={`text-xs mt-1 ${isCurrent ? "text-gray-300" : "text-gray-500"}`}>{phase.desc}</div>
                </div>
                <div className="w-24 text-right pr-2 font-bold tracking-widest text-xs">
                  {statusText}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
