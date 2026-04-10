import { useState, useEffect } from 'react';
import { WORKOUT_PLANS } from '../data/exercises';

export interface CompletedWorkout {
  id: string;
  workoutId: number;
  workoutName: string;
  date: string;
  duration: number;
  exercisesCompleted: number;
}

export const useWorkouts = () => {
  const [completedWorkouts, setCompletedWorkouts] = useState<CompletedWorkout[]>(() => {
    try {
      const saved = localStorage.getItem('sc_completed_workouts');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem('sc_completed_workouts', JSON.stringify(completedWorkouts));
  }, [completedWorkouts]);

  const completeWorkout = (workoutId: number, duration: number, exercisesCompleted: number) => {
    const plan = WORKOUT_PLANS.find(p => p.id === workoutId);
    if (!plan) return;
    const newEntry: CompletedWorkout = {
      id: Date.now().toString(),
      workoutId,
      workoutName: plan.name,
      date: new Date().toISOString(),
      duration,
      exercisesCompleted,
    };
    setCompletedWorkouts(prev => [newEntry, ...prev]);
  };

  const isCompletedToday = (workoutId: number) => {
    const today = new Date().toDateString();
    return completedWorkouts.some(w =>
      w.workoutId === workoutId && new Date(w.date).toDateString() === today
    );
  };

  const getStreak = () => {
    if (completedWorkouts.length === 0) return 0;
    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 365; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const hasWorkout = completedWorkouts.some(w =>
        new Date(w.date).toDateString() === checkDate.toDateString()
      );
      if (hasWorkout) { streak++; }
      else if (i > 0) { break; }
    }
    return streak;
  };

  const getWeeklyData = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const count = completedWorkouts.filter(w =>
        new Date(w.date).toDateString() === date.toDateString()
      ).length;
      days.push({
        label: ['N', 'P', 'T', 'S', 'Č', 'P', 'S'][date.getDay()],
        count,
      });
    }
    return days;
  };

  const thisWeek = completedWorkouts.filter(w => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(w.date) > weekAgo;
  }).length;

  return {
    completedWorkouts,
    completeWorkout,
    isCompletedToday,
    streak: getStreak(),
    weeklyData: getWeeklyData(),
    totalWorkouts: completedWorkouts.length,
    thisWeek,
  };
};