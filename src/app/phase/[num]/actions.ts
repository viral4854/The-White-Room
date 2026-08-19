"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function submitDayEvaluation(progressId: string, dayId: string, phaseNum: number, scores: { taskId: string, score: number, drifts?: number }[]) {
  
  let allPerfect = true;
  
  for (const item of scores) {
    let finalScore = item.score;
    
    if (item.score < 70) {
      finalScore -= 50;
      allPerfect = false;
    } else if (item.score < 80) {
      finalScore -= 15;
      allPerfect = false;
    } else if (item.score < 90) {
      finalScore -= 5;
      allPerfect = false;
    } else if (item.score === 100) {
      finalScore += 5;
    } else {
      allPerfect = false;
    }

    const data: any = {
      score: finalScore,
      completed: true
    };
    if (item.drifts !== undefined) {
      data.actualDrifts = item.drifts;
    }

    await prisma.task.update({
      where: { id: item.taskId },
      data
    });
  }

  if (allPerfect) {
    for (const item of scores) {
      const task = await prisma.task.findUnique({ where: { id: item.taskId } });
      if (task && task.score !== null) {
        await prisma.task.update({
          where: { id: item.taskId },
          data: { score: task.score + 10 }
        });
      }
    }
  }

  await prisma.day.update({
    where: { id: dayId },
    data: { locked: true }
  });

  const progress = await prisma.progress.findUnique({
    where: { id: progressId },
    include: {
      days: {
        include: { tasks: true }
      }
    }
  });

  if (progress && progress.currentPhase === phaseNum) {
    // Phase length depends on the phase. Phase 1 is 14 days. Phase 2 is 7 days.
    const phaseLength = phaseNum === 1 ? 14 : (phaseNum === 2 ? 7 : 14);
    const startDay = phaseNum === 1 ? 0 : 14; 
    // Wait, if Phase 2 is 7 days, its days will be 15 to 21.
    // We should probably rely on finding days that belong to this phase.
    
    // Actually, Phase 1 = Day 1-14. Phase 2 = Day 15-21.
    const phaseDays = progress.days.filter(d => {
      if (phaseNum === 1) return d.dayNumber >= 1 && d.dayNumber <= 14;
      if (phaseNum === 2) return d.dayNumber >= 15 && d.dayNumber <= 21;
      return false;
    });
    
    const allLocked = phaseDays.every(d => d.locked);
    
    if (allLocked && phaseDays.length > 0) {
      let totalTasks = 0;
      let totalScore = 0;
      
      phaseDays.forEach(d => {
        d.tasks.forEach(t => {
          totalTasks++;
          if (t.score !== null) totalScore += t.score;
        });
      });
      
      const aggregateScore = totalTasks > 0 ? (totalScore / totalTasks) : 0;
      
      if (aggregateScore >= 90) {
        await prisma.progress.update({
          where: { id: progressId },
          data: { currentPhase: phaseNum + 1 }
        });
      }
    }
  }

  revalidatePath("/");
  revalidatePath(`/phase/${phaseNum}`);
  redirect(`/phase/${phaseNum}`);
}

export async function initializePhaseTwo(progressId: string) {
  // Check if we already created days 15-21
  const existingDays = await prisma.day.findMany({
    where: { progressId, dayNumber: { gte: 15, lte: 21 } }
  });
  
  if (existingDays.length > 0) {
    return; // Already initialized
  }

  // Set user to Phase 2 if not already
  await prisma.progress.update({
    where: { id: progressId },
    data: { currentPhase: 2 }
  });

  // Create the 7 days
  for (let i = 1; i <= 7; i++) {
    const dayNumber = 14 + i;
    
    // Detox tasks (same for all 7 days)
    const tasks: { title: string; evalType: string; targetTime?: number }[] = [
      { title: "No Phone", evalType: "CHECKLIST" },
      { title: "No Social Media", evalType: "CHECKLIST" },
      { title: "No Games", evalType: "CHECKLIST" },
      { title: "No Junk Food", evalType: "CHECKLIST" },
    ];

    // Work Blocks
    // Days 1-3: 2 hours (x2) = 7200 seconds
    // Days 4-7: 3 hours (x2) = 10800 seconds
    const workSeconds = i <= 3 ? 7200 : 10800;
    tasks.push({ title: "Deep Work Block 1", evalType: "TIMER", targetTime: workSeconds });
    tasks.push({ title: "Deep Work Block 2", evalType: "TIMER", targetTime: workSeconds });

    // Meditation Blocks
    // Days 1-3: 5 mins (x3) = 300 seconds
    // Days 4-7: 10 mins (x3) = 600 seconds
    const medSeconds = i <= 3 ? 300 : 600;
    tasks.push({ title: "Meditation Block 1", evalType: "TIMER", targetTime: medSeconds });
    tasks.push({ title: "Meditation Block 2", evalType: "TIMER", targetTime: medSeconds });
    tasks.push({ title: "Meditation Block 3", evalType: "TIMER", targetTime: medSeconds });

    await prisma.day.create({
      data: {
        progressId,
        dayNumber,
        tasks: {
          create: tasks
        }
      }
    });
  }

  revalidatePath("/");
  revalidatePath("/phase/2");
}
