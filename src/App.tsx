/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  FamilyMember,
  TaskLabel,
  TaskTemplate,
  Task,
  DailyBoard,
  WeeklyReward
} from './types';
import {
  INITIAL_MEMBERS,
  INITIAL_LABELS,
  INITIAL_TEMPLATES,
  INITIAL_TASKS,
  INITIAL_BOARDS,
  INITIAL_REWARDS,
  getTodayKey
} from './data';
import { TaskBoard } from './components/TaskBoard';
import { StatsDashboard } from './components/StatsDashboard';
import { FamilySection } from './components/FamilySection';
import { Sparkles, ClipboardList, BarChart2, Users, Flame, Award, ChevronRight, HelpCircle } from 'lucide-react';

export default function App() {
  // --- Persistent Storage State ---
  const [members, setMembers] = useState<FamilyMember[]>(() => {
    const saved = localStorage.getItem('gtb_members');
    return saved ? JSON.parse(saved) : INITIAL_MEMBERS;
  });

  const [labels, setLabels] = useState<TaskLabel[]>(() => {
    const saved = localStorage.getItem('gtb_labels');
    return saved ? JSON.parse(saved) : INITIAL_LABELS;
  });

  const [templates, setTemplates] = useState<TaskTemplate[]>(() => {
    const saved = localStorage.getItem('gtb_templates');
    return saved ? JSON.parse(saved) : INITIAL_TEMPLATES;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('gtb_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [boards, setBoards] = useState<DailyBoard[]>(() => {
    const saved = localStorage.getItem('gtb_boards');
    return saved ? JSON.parse(saved) : INITIAL_BOARDS;
  });

  const [rewards, setRewards] = useState<WeeklyReward[]>(() => {
    const saved = localStorage.getItem('gtb_rewards');
    return saved ? JSON.parse(saved) : INITIAL_REWARDS;
  });

  // --- Active Session States ---
  const [selectedDate, setSelectedDate] = useState<string>(getTodayKey());
  const [currentUser, setCurrentUser] = useState<string>('1'); // Papa defaults as active user
  const [activeTab, setActiveTab] = useState<'board' | 'stats' | 'manage'>('board');

  // --- Celebration State ---
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [confetti, setConfetti] = useState<{ id: number; left: number; top: number; size: number; emoji: string; delay: number }[]>([]);

  // Synchronize state down to LocalStorage
  useEffect(() => {
    localStorage.setItem('gtb_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('gtb_labels', JSON.stringify(labels));
  }, [labels]);

  useEffect(() => {
    localStorage.setItem('gtb_templates', JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    localStorage.setItem('gtb_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('gtb_boards', JSON.stringify(boards));
  }, [boards]);

  useEffect(() => {
    localStorage.setItem('gtb_rewards', JSON.stringify(rewards));
  }, [rewards]);

  // Current active board detail
  const activeBoard = boards.find((b) => b.id === selectedDate) || null;

  // Header stats context items
  const activeUserObj = members.find((m) => m.id === currentUser);

  // --- Custom Confetti Explosion for task completions ---
  const triggerConfettiExplosion = () => {
    setIsCelebrating(true);
    const emojis = ['🎉', '✨', '⭐️', '🏆', '🍿', '🍕', '🍰', '💪', '🦁', '🥳', '🎈'];
    const particles = Array.from({ length: 40 }).map((_, i) => ({
      id: Date.now() + i,
      left: Math.random() * 80 + 10, // Random percentage spread across the board view
      top: Math.random() * 30 + 10,
      size: Math.random() * 1.5 + 1.2, // size multiplier
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      delay: Math.random() * 0.4,
    }));
    setConfetti(particles);

    // Fade out after 3.5 seconds
    setTimeout(() => {
      setIsCelebrating(false);
      setConfetti([]);
    }, 3800);
  };

  // --- Action Handlers ---

  // Initialize a day board if empty
  const handleInitializeBoard = () => {
    const newBoard: DailyBoard = {
      id: selectedDate,
      isCreated: true,
      notes: ''
    };
    setBoards((prev) => [...prev, newBoard]);
  };

  // Add completely custom chore card directly to today's board
  const handleAddCustomTask = (taskData: Omit<Task, 'id' | 'status' | 'boardId'>) => {
    const newTask: Task = {
      ...taskData,
      id: `task-${Date.now()}`,
      status: 'backlog',
      boardId: selectedDate,
    };
    setTasks((prev) => [...prev, newTask]);
  };

  // Fast add from preset template catalog
  const handleAddFromTemplate = (template: TaskTemplate, assignedTo: string[]) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      name: template.name,
      description: template.description,
      priority: template.priority,
      labels: template.labels,
      assignedTo: assignedTo,
      status: 'backlog',
      boardId: selectedDate,
      points: template.points,
    };
    setTasks((prev) => [...prev, newTask]);
  };

  // Move task step-by-step or finalize completing/failing
  const handleMoveTask = (
    taskId: string,
    newStatus: 'backlog' | 'doing' | 'done',
    outcome?: 'completed' | 'failed',
    completedBy?: string
  ) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updated: Task = {
            ...t,
            status: newStatus,
            outcome: outcome,
            completedBy: completedBy,
            completedAt: outcome ? new Date().toISOString() : undefined,
          };

          // Trigger confetti only if transitioning to Completed!
          if (newStatus === 'done' && outcome === 'completed') {
            triggerConfettiExplosion();
          }

          return updated;
        }
        return t;
      })
    );
  };

  // Remove a task card completely
  const handleDeleteTask = (taskId: string) => {
    if (confirm('Weet je zeker dat je deze taak wilt verwijderen?')) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }
  };

  // Update a family member details
  const handleUpdateMember = (id: string, name: string, emoji: string, color: string) => {
    setMembers((prev) =>
      prev.map((m) => {
        if (m.id === id) {
          return { ...m, name, avatarEmoji: emoji, avatarColor: color };
        }
        return m;
      })
    );
  };

  // Add a brand new family profile member
  const handleAddMember = (name: string, emoji: string, color: string) => {
    const newMember: FamilyMember = {
      id: `member-${Date.now()}`,
      name,
      avatarEmoji: emoji,
      avatarColor: color,
    };
    setMembers((prev) => [...prev, newMember]);
  };

  // Delete family profile member
  const handleRemoveMember = (id: string) => {
    if (confirm('Weet je zeker dat je dit gezinslid wilt verwijderen? Weet ook dat diens opdrachten wees worden.')) {
      setMembers((prev) => prev.filter((m) => m.id !== id));
      if (currentUser === id) {
        setCurrentUser(members[0]?.id || '1');
      }
    }
  };

  // Preset Template Actions
  const handleAddTemplate = (tplData: Omit<TaskTemplate, 'id'>) => {
    const newTpl: TaskTemplate = {
      ...tplData,
      id: `template-${Date.now()}`,
    };
    setTemplates((prev) => [...prev, newTpl]);
  };

  const handleRemoveTemplate = (id: string) => {
    setTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
  };

  // Claim weekly reward card
  const handleClaimReward = () => {
    setRewards((prev) =>
      prev.map((r) => {
        if (r.id === '2026-W24') {
          return { ...r, status: 'claimed' };
        }
        return r;
      })
    );
    // Trigger double confetti celebration
    triggerConfettiExplosion();
  };

  // Erase points metrics for a fresh start each week
  const handleResetWeeklyScores = () => {
    if (confirm('Weet je zeker dat je alle behaalde scores van de gezinsleden wilt resetten naar 0 voor de nieuwe week? Dit poetst ook de done-geschiedenis leeg.')) {
      setTasks((prev) => prev.filter((t) => t.status !== 'done'));
      setRewards((prev) =>
        prev.map((r) => {
          if (r.id === '2026-W24') {
            return { ...r, status: 'active', winnerId: null };
          }
          return r;
        })
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-gray-800 flex flex-col relative pb-12 selection:bg-sky-100">
      
      {/* Animated Confetti Canvas Wrapper */}
      {isCelebrating && (
        <div className="absolute inset-x-0 top-0 bottom-0 pointer-events-none z-50 overflow-hidden">
          {confetti.map((p) => (
            <div
              key={p.id}
              className="absolute text-3xl select-none animate-[bounce_1.5s_infinite_alternate]"
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                fontSize: `${p.size}rem`,
                animationDelay: `${p.delay}s`,
                transition: 'all 3s ease-in-out',
              }}
            >
              {p.emoji}
            </div>
          ))}
        </div>
      )}

      {/* Primary Navigation Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-600 p-2.5 rounded-xl text-white shadow-sm flex items-center justify-center shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display">Gezinstakenbord</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">Vandaag &bull; {members.length} Leden Actief</p>
          </div>
        </div>

        {/* Dynamic Navigation Tabs Controls */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 gap-1 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('board')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${
              activeTab === 'board'
                ? 'bg-white border border-slate-200 text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <ClipboardList size={13} />
            Takenbord
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${
              activeTab === 'stats'
                ? 'bg-white border border-slate-200 text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <BarChart2 size={13} />
            Statistieken
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`flex-1 md:flex-none flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all cursor-pointer ${
              activeTab === 'manage'
                ? 'bg-white border border-slate-200 text-slate-900 shadow-xs'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <Users size={13} />
            Beheer Catalogus
          </button>
        </div>

        {/* Operating Identity Select Bar */}
        <div className="flex items-center gap-3 bg-white border border-slate-200 px-3.5 py-1.5 rounded-xl shadow-xs shrink-0 w-full md:w-auto justify-between md:justify-start">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Wie bedient?</span>
          <div className="flex gap-1.5">
            {members.map((m) => {
              const isActive = currentUser === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setCurrentUser(m.id)}
                  title={`Selecteer ${m.name}`}
                  className={`h-8 w-8 rounded-full text-base flex items-center justify-center border-2 transition-all duration-150 relative cursor-pointer ${
                    m.avatarColor
                  } ${isActive ? 'ring-2 ring-indigo-600 ring-offset-2 scale-110 font-bold' : 'opacity-65 hover:opacity-100'}`}
                >
                  {m.avatarEmoji}
                  {isActive && (
                    <span className="absolute -bottom-1 -right-1 flex h-2.5 w-2.5 rounded-full bg-indigo-600 ring-2 ring-white" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Container Wrapper */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'board' && (
          <TaskBoard
            board={activeBoard}
            tasks={tasks}
            members={members}
            labels={labels}
            templates={templates}
            onAddCustomTask={handleAddCustomTask}
            onAddFromTemplate={handleAddFromTemplate}
            onMoveTask={handleMoveTask}
            onDeleteTask={handleDeleteTask}
            onInitializeBoard={handleInitializeBoard}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            currentUser={currentUser}
          />
        )}

        {activeTab === 'stats' && (
          <StatsDashboard
            tasks={tasks}
            members={members}
            reward={rewards[0]}
            onClaimReward={handleClaimReward}
            onResetWeeklyStats={handleResetWeeklyScores}
          />
        )}

        {activeTab === 'manage' && (
          <FamilySection
            members={members}
            templates={templates}
            labels={labels}
            onUpdateMember={handleUpdateMember}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
            onAddTemplate={handleAddTemplate}
            onRemoveTemplate={handleRemoveTemplate}
          />
        )}
      </main>

    </div>
  );
}
