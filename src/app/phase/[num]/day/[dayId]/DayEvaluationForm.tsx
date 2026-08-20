"use client";

import { useState, useTransition } from "react";
import { submitDayEvaluation } from "../../actions";
import LiveTimer from "./LiveTimer";

type Task = { id: string; title: string; evalType: string; targetTime: number | null; score: number | null };

export default function DayEvaluationForm({ 
  tasks, 
  dayId, 
  progressId, 
  phaseNum 
}: { 
  tasks: Task[], 
  dayId: string, 
  progressId: string, 
  phaseNum: number 
}) {
  const [scores, setScores] = useState<Record<string, { score: number, drifts?: number }>>(() => {
    const init: Record<string, { score: number, drifts?: number }> = {};
    tasks.forEach(t => {
      if (t.score !== null) {
        // We only care about the UI visual state here. The score in DB is penalized.
        // For CHECKLIST and SCORE, t.score is the exact value they got.
        init[t.id] = { score: t.score, drifts: t.score !== null ? undefined : undefined }; 
      }
    });
    return init;
  });
  const [isPending, startTransition] = useTransition();
  const [activeTimerTask, setActiveTimerTask] = useState<Task | null>(null);

  const handleScoreChange = (taskId: string, val: string) => {
    if (val === "" || (/^\d+$/.test(val) && parseInt(val) >= 0 && parseInt(val) <= 100)) {
      setScores(prev => ({ ...prev, [taskId]: { score: val === "" ? 0 : parseInt(val) } }));
    }
  };

  const handleChecklistChange = (taskId: string, maintained: boolean) => {
    setScores(prev => ({ ...prev, [taskId]: { score: maintained ? 100 : 0 } }));
  };

  const handleTimerComplete = (taskId: string, drifts: number) => {
    // Penalty math for Timer Drifts
    let finalScore = 100; // Base score for completing the timer
    
    // As per user rule: 
    // 0-5 drifts: 0 penalty
    // 6-8 drifts: -5
    // 9-10 drifts: -10
    // 11-15 drifts: -20
    // 16+ drifts: -50
    if (drifts >= 16) {
      finalScore -= 50;
    } else if (drifts >= 11) {
      finalScore -= 20;
    } else if (drifts >= 9) {
      finalScore -= 10;
    } else if (drifts >= 6) {
      finalScore -= 5;
    }

    setScores(prev => ({ ...prev, [taskId]: { score: finalScore, drifts } }));
    setActiveTimerTask(null);
  };

  const allFilled = tasks.every(t => scores[t.id] !== undefined);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allFilled) return;

    const payload = tasks.map(t => ({
      taskId: t.id,
      score: scores[t.id].score,
      drifts: scores[t.id].drifts
    }));

    startTransition(() => {
      submitDayEvaluation(progressId, dayId, phaseNum, payload);
    });
  };

  return (
    <>
      {activeTimerTask && activeTimerTask.targetTime && (
        <LiveTimer 
          title={activeTimerTask.title}
          targetTime={activeTimerTask.targetTime}
          onComplete={(drifts) => handleTimerComplete(activeTimerTask.id, drifts)}
          onCancel={() => setActiveTimerTask(null)}
        />
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <table className="clinical-table">
          <thead>
            <tr>
              <th className="w-2/3">Protocol</th>
              <th className="text-right">Evaluation</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(task => {
              const hasScore = scores[task.id] !== undefined;
              
              return (
                <tr key={task.id}>
                  <td className="font-bold uppercase tracking-widest text-sm">{task.title}</td>
                  <td className="text-right">
                    
                    {task.evalType === "SCORE" && (
                      <input
                        type="text"
                        required
                        value={scores[task.id]?.score || ""}
                        onChange={(e) => handleScoreChange(task.id, e.target.value)}
                        placeholder="0"
                        className="clinical-input w-24 text-center py-2 text-lg font-bold"
                        disabled={isPending}
                      />
                    )}

                    {task.evalType === "CHECKLIST" && (
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleChecklistChange(task.id, true)}
                          className={`clinical-btn px-4 py-2 text-xs font-bold tracking-widest uppercase transition-colors ${hasScore && scores[task.id].score === 100 ? 'bg-black text-white' : 'hover:bg-gray-200'}`}
                          disabled={isPending}
                        >
                          MAINTAINED
                        </button>
                        <button
                          type="button"
                          onClick={() => handleChecklistChange(task.id, false)}
                          className={`clinical-btn px-4 py-2 text-xs font-bold tracking-widest uppercase transition-colors ${hasScore && scores[task.id].score === 0 ? 'bg-black text-white' : 'hover:bg-gray-200'}`}
                          disabled={isPending}
                        >
                          FAILED
                        </button>
                      </div>
                    )}

                    {task.evalType === "TIMER" && (
                      <div>
                        {hasScore ? (
                          <div className="flex flex-col items-end">
                            <span className="font-bold text-lg">{scores[task.id].score} PTS</span>
                            <span className="text-xs text-gray-500 font-bold tracking-widest">{scores[task.id].drifts} DRIFTS</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setActiveTimerTask(task)}
                            className="clinical-btn px-6 py-2 text-xs font-bold tracking-widest uppercase hover:bg-black hover:text-white transition-colors"
                            disabled={isPending}
                          >
                            INITIATE TIMER
                          </button>
                        )}
                      </div>
                    )}

                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        <div className="w-full flex justify-end mt-4">
          <button
            type="submit"
            disabled={!allFilled || isPending}
            className="clinical-btn px-8 py-4 w-full md:w-auto text-center"
          >
            {isPending ? "PROCESSING..." : "SUBMIT & LOCK DAY"}
          </button>
        </div>
      </form>
    </>
  );
}
