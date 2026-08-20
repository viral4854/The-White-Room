"use client";

import { getRandomQuote } from "@/lib/quotes";
import Link from "next/link";
import { useEffect, useState } from "react";

type Task = { id: string; title: string; completed: boolean; dayId: string; score: number | null };
type Day = { id: string; dayNumber: number; tasks: Task[]; locked: boolean };

export default function PhaseOneCalendar({ days, phaseNum }: { days: Day[], phaseNum: number }) {
  const [quote, setQuote] = useState({ text: "", author: "" });

  useEffect(() => {
    setQuote(getRandomQuote());
  }, []);

  // Find "Today": the first day that is not locked
  let currentDayIndex = 0;
  for (let i = 0; i < days.length; i++) {
    if (!days[i].locked) {
      currentDayIndex = i;
      break;
    }
  }
  
  const allLocked = days.every(d => d.locked);
  if (allLocked && days.length > 0) {
    currentDayIndex = days.length - 1;
  }

  const currentDay = days[currentDayIndex];

  return (
    <div className="w-full flex flex-col gap-16">
      
      {quote.text && (
        <div className="border-l-4 border-black pl-4 py-2 italic text-sm text-gray-600 font-bold tracking-widest">
          "{quote.text}" — {quote.author}
        </div>
      )}

      {allLocked && (
        <div className="border border-black p-4 bg-black text-white text-center font-bold uppercase tracking-widest text-sm animate-fade-in-up">
          PHASE EVALUATION COMPLETE. 
        </div>
      )}

      {/* TODAY SECTION */}
      {!allLocked && (
        <section>
          <h2 className="text-xl font-bold tracking-widest uppercase border-b-2 border-black pb-2 mb-6 flex justify-between">
            <span>1. CURRENT COMMITMENT</span>
            <span>DAY {currentDay?.dayNumber.toString().padStart(3, '0')}</span>
          </h2>
          
          <div className="overflow-x-auto mb-6">
            <table className="clinical-table w-full min-w-[300px]">
              <thead>
                <tr>
                  <th className="w-1/2">Protocol</th>
                  <th className="text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {currentDay?.tasks.map(task => (
                  <tr key={task.id}>
                    <td className="font-bold">{task.title}</td>
                    <td className="text-right font-bold text-gray-400">PENDING EVALUATION</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="w-full flex justify-end">
            <Link 
              href={`/phase/${phaseNum}/day/${currentDay.id}`}
              className="px-8 py-3 bg-black text-white font-bold tracking-widest uppercase hover:bg-gray-800 transition-colors"
            >
              INITIATE EVALUATION
            </Link>
          </div>
        </section>
      )}

      {/* MATRIX SECTION */}
      <section>
        <h2 className="text-xl font-bold tracking-widest uppercase border-b-2 border-black pb-2 mb-6">
          MATRIX (14 DAYS)
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-7 gap-2">
          {days.map(day => {
            const isToday = day.id === currentDay?.id && !allLocked;
            const isPast = day.dayNumber < (currentDay?.dayNumber || 0);

            let bgClass = "bg-white border-black";
            let textClass = "text-black";
            let displayScore = "—";

            if (day.locked) {
              const totalTasks = day.tasks.length;
              const totalScore = day.tasks.reduce((sum, t) => sum + (t.score || 0), 0);
              const avgScore = totalTasks > 0 ? Math.round(totalScore / totalTasks) : 0;
              
              if (avgScore >= 90) {
                bgClass = "bg-black border-black";
                textClass = "text-white";
              } else if (avgScore >= 70) {
                bgClass = "bg-gray-300 border-gray-500";
                textClass = "text-black";
              } else {
                bgClass = "bg-red-900 border-red-900";
                textClass = "text-white";
              }
              displayScore = avgScore.toString();
            } else if (isPast) {
              bgClass = "bg-gray-100 border-gray-300";
              textClass = "text-gray-400";
            } else if (isToday) {
              bgClass = "bg-white border-black border-2";
              textClass = "text-black font-bold";
              displayScore = "ACTIVE";
            } else {
              bgClass = "bg-white border-gray-300";
              textClass = "text-gray-400";
            }

            return (
              <Link href={`/phase/${phaseNum}/day/${day.id}`} key={day.id}>
                <div className={`border p-3 flex flex-col justify-between h-24 transition-colors hover:brightness-90 ${bgClass} ${textClass}`}>
                  <div className="text-xs tracking-widest uppercase">
                    D{day.dayNumber.toString().padStart(2, '0')}
                  </div>
                  <div className="text-right text-lg font-bold">
                    {displayScore}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  );
}
