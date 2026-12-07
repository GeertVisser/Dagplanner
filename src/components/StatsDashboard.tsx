/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Task, FamilyMember, WeeklyReward } from '../types';
import { Trophy, ShieldAlert, Award, Star, Flame, CheckCircle, RefreshCw } from 'lucide-react';

interface StatsDashboardProps {
  tasks: Task[];
  members: FamilyMember[];
  reward: WeeklyReward;
  onClaimReward: () => void;
  onResetWeeklyStats: () => void;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({
  tasks,
  members,
  reward,
  onClaimReward,
  onResetWeeklyStats,
}) => {
  // Aggregate stats per member
  const memberStats = useMemo(() => {
    const stats: Record<
      string,
      {
        id: string;
        name: string;
        emoji: string;
        color: string;
        completedCount: number;
        failedCount: number;
        points: number;
        accuracy: number;
      }
    > = {};

    // Initialize all 4 members
    members.forEach((m) => {
      stats[m.id] = {
        id: m.id,
        name: m.name,
        emoji: m.avatarEmoji,
        color: m.avatarColor,
        completedCount: 0,
        failedCount: 0,
        points: 0,
        accuracy: 100,
      };
    });

    // Populate from tasks
    tasks.forEach((task) => {
      if (task.status === 'done') {
        const isCompleted = task.outcome === 'completed';
        const operatorId = task.completedBy || (task.assignedTo.length > 0 ? task.assignedTo[0] : null);
        
        if (operatorId && stats[operatorId]) {
          if (isCompleted) {
            stats[operatorId].completedCount += 1;
            stats[operatorId].points += task.points;
          } else {
            stats[operatorId].failedCount += 1;
          }
        }
      }
    });

    // Calculate accuracies
    return Object.values(stats).map((mStats) => {
      const total = mStats.completedCount + mStats.failedCount;
      const accuracy = total > 0 ? Math.round((mStats.completedCount / total) * 100) : 100;
      return { ...mStats, accuracy };
    });
  }, [tasks, members]);

  // Determine current active leader / winner
  type MemberStat = (typeof memberStats)[number];

  // Determine current active leader / winner
  const leaderInfo = useMemo<{ winner: MemberStat | null; topPoints: number }>(() => {
    let bestMember: MemberStat | null = null;
    let maxPoints = 0;

    for (const member of memberStats) {
      if (member.points > maxPoints) {
        maxPoints = member.points;
        bestMember = member;
      }
    }

    return { winner: bestMember, topPoints: maxPoints };
  }, [memberStats]);

  // Aggregate stats on tasks often not completed ("welke taken vaak niet afgerond worden")
  const troublesomeTasks = useMemo(() => {
    const taskTally: Record<string, { name: string; completed: number; failed: number }> = {};
    
    tasks.forEach((t) => {
      if (t.status === 'done') {
        if (!taskTally[t.name]) {
          taskTally[t.name] = { name: t.name, completed: 0, failed: 0 };
        }
        if (t.outcome === 'completed') {
          taskTally[t.name].completed += 1;
        } else {
          taskTally[t.name].failed += 1;
        }
      }
    });

    return Object.values(taskTally)
      .filter((item) => item.failed > 0)
      .sort((a, b) => b.failed - a.failed)
      .slice(0, 3); // top 3 most failed tasks
  }, [tasks]);

  const totalPointsEarned = memberStats.reduce((acc, curr) => acc + curr.points, 0);

  return (
    <div id="stats-dashboard-module" className="space-y-8">
      
      {/* Upper Grid: Total Points & Current Weekly Reward status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Award Presentation card */}
        <div className="lg:col-span-2 bg-linear-to-tr from-indigo-950 via-slate-900 to-indigo-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden border border-indigo-950">
          {/* Subtle light background circles */}
          <div className="absolute top-0 right-0 h-44 w-44 rounded-full bg-indigo-500/10 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-sky-500/10 blur-xl" />

          <div className="relative space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 text-[10px] font-bold tracking-wider uppercase rounded-full border border-indigo-400/20 flex items-center gap-1">
                <Flame size={10} className="fill-indigo-300" />
                Beloning van de week
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold tracking-tight leading-snug">
                🎁 {reward.rewardTitle}
              </h3>
              <p className="text-xs text-gray-400">
                Verdien als gezin punten om deze beloning vrij te spelen! Doel is <b>{reward.pointsGoal}</b> punten.
              </p>
            </div>

            {/* Combined Points Progress Bar */}
            <div className="space-y-1.5 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-indigo-200">Gezamenlijke Voortgang</span>
                <span className="font-bold text-sky-400">{totalPointsEarned} / {reward.pointsGoal} punten</span>
              </div>
              <div className="w-full h-3 bg-indigo-950 rounded-full overflow-hidden border border-indigo-800/20 p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-indigo-400 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((totalPointsEarned / reward.pointsGoal) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Weekly Winner Announcement */}
            {totalPointsEarned >= reward.pointsGoal && leaderInfo.winner ? (
              <div className="pt-4 border-t border-indigo-800/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 flex items-center justify-center text-2xl animate-bounce">
                    👑
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">Weggegeven aan: {leaderInfo.winner.emoji} {leaderInfo.winner.name}!</h4>
                    <p className="text-[11px] text-indigo-200/80">
                      Gezinsheld met de hoogste score van deze week (<b>{leaderInfo.topPoints} pnt</b>).
                    </p>
                  </div>
                </div>

                {reward.status === 'active' ? (
                  <button
                    onClick={onClaimReward}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer animate-pulse"
                  >
                    Claim Beloning! 🥞🎉
                  </button>
                ) : (
                  <span className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                    Opgeëist! Enjoy! ✨
                  </span>
                )}
              </div>
            ) : (
              <p className="text-xs text-indigo-300/80 pt-2 italic">
                {totalPointsEarned >= reward.pointsGoal
                  ? 'Er zijn momenteel geen punten verdiend om de winnaar aan te wijzen.'
                  : `Nog ${reward.pointsGoal - totalPointsEarned} punten te gaan om de gezinsbeloning te ontgrendelen!`}
              </p>
            )}
          </div>
        </div>

        {/* Info card: Weekly stats control block */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bord Beheer</h4>
            <h3 className="text-base font-bold text-gray-800">Uitleg & Reset</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Elke week telt het Gezinstakenbord de punten bij elkaar op. De beste speler wint de weekopdracht. Start een nieuwe week om alle week scores te poetsen.
            </p>
          </div>

          <button
            onClick={onResetWeeklyStats}
            className="mt-6 w-full py-2 px-4 rounded-xl border border-gray-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-100 text-gray-600 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <RefreshCw size={13} />
            Reset Week Scores
          </button>
        </div>

      </div>

      {/* Main stats layout per individual */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {memberStats.map((member) => {
          const isLeader = leaderInfo.winner && leaderInfo.winner.id === member.id && leaderInfo.topPoints > 0;
          
          return (
            <div
              key={member.id}
              className={`bg-white rounded-3xl border p-5 flex flex-col justify-between transition-all duration-300 ${
                isLeader
                  ? 'border-amber-400 ring-4 ring-amber-400/5 shadow-md relative overflow-hidden'
                  : 'border-slate-100 shadow-xs'
              }`}
            >
              {isLeader && (
                <div className="absolute top-0 right-0 bg-amber-400 text-amber-950 font-bold text-[10px] tracking-widest px-3 py-1 rounded-bl-xl font-mono uppercase flex items-center gap-1">
                  👑 Held
                </div>
              )}

              <div className="space-y-4">
                {/* Header face */}
                <div className="flex items-center gap-3">
                  <div className={`h-11 w-11 rounded-full text-2xl flex items-center justify-center border-2 shadow-xs ${member.color}`}>
                    {member.emoji}
                  </div>
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900">{member.name}</h4>
                    <span className="text-[10px] text-gray-400 uppercase tracking-wide font-semibold">Gezinslid</span>
                  </div>
                </div>

                {/* Accuracy percentage bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-400">Voltooiing:</span>
                    <span className={`font-semibold ${member.accuracy >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {member.accuracy}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        member.accuracy >= 75 ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${member.accuracy}%` }}
                    />
                  </div>
                </div>

                {/* Substats boxes grid */}
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-50">
                    <span className="block text-lg font-bold text-emerald-700">{member.completedCount}</span>
                    <span className="text-[9px] uppercase font-bold text-emerald-600/80">Klaar</span>
                  </div>
                  <div className="bg-rose-50/50 p-2.5 rounded-xl border border-rose-50">
                    <span className="block text-lg font-bold text-rose-700">{member.failedCount}</span>
                    <span className="text-[9px] uppercase font-bold text-rose-600/80">Niet gedaan</span>
                  </div>
                </div>
              </div>

              {/* Total score box */}
              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-xs text-gray-400">Persoonlijke score:</span>
                <span className="font-extrabold text-sm text-indigo-700 flex items-center gap-0.5 bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100/40">
                  ⚡️ {member.points} pnt
                </span>
              </div>

            </div>
          );
        })}
      </div>

      {/* Troublesome chores tracker: highlighting chores with high fail count */}
      {troublesomeTasks.length > 0 && (
        <div className="bg-red-50/50 border border-red-100 rounded-3xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <ShieldAlert className="text-rose-600" size={20} />
            <div>
              <h3 className="font-extrabold text-sm text-slate-950 uppercase tracking-wider">Aandachtspunten</h3>
              <p className="text-xs text-gray-500">Deze opdrachten worden momenteel het vaakst herhaaldelijk afgekeurd of niet afgerond.</p>
            </div>
          </div>

          <div className="space-y-3">
            {troublesomeTasks.map((item, idx) => (
              <div key={idx} className="bg-white p-3 rounded-2xl border border-red-200/50 flex items-center justify-between text-sm">
                <span className="font-semibold text-gray-700">{item.name}</span>
                <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2 py-1 rounded-lg">
                  ❌ {item.failed}x overgeslagen / niet gedaan
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
