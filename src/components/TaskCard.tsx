/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Task, FamilyMember, TaskLabel } from '../types';
import { LABEL_BG_IMAGES } from '../data';
import { Play, Check, X, ShieldAlert, RotateCcw, Trash2, Tag, Calendar } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  members: FamilyMember[];
  labels: TaskLabel[];
  onMoveTask: (taskId: string, newStatus: 'backlog' | 'doing' | 'done', outcome?: 'completed' | 'failed', completedBy?: string) => void;
  onDeleteTask: (taskId: string) => void;
  currentUser: string; // Active family member selected as the direct operator
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  members,
  labels,
  onMoveTask,
  onDeleteTask,
  currentUser,
}) => {
  // Find assignees for this task
  const assignedMembers = members.filter((m) => task.assignedTo.includes(m.id));

  // Determine background image based on task name or first label
  const taskLabel = labels.find((l) => task.labels.includes(l.id));
  const bgKeyword = taskLabel?.bgKeyword || 'default';
  
  // Custom logic: check if name matches some common keyword
  let coverUrl = LABEL_BG_IMAGES[bgKeyword];
  const lowerName = task.name.toLowerCase();
  
  if (lowerName.includes('keuken') || lowerName.includes('koken') || lowerName.includes('afwas') || lowerName.includes('vaat')) {
    coverUrl = LABEL_BG_IMAGES.kitchen;
  } else if (lowerName.includes('hond') || lowerName.includes('kat') || lowerName.includes('dier')) {
    coverUrl = LABEL_BG_IMAGES.dog;
  } else if (lowerName.includes('schoon') || lowerName.includes('stofzuig') || lowerName.includes('opruimen') || lowerName.includes('kamer')) {
    coverUrl = LABEL_BG_IMAGES.cleaning;
  } else if (lowerName.includes('leer') || lowerName.includes('school') || lowerName.includes('boek') || lowerName.includes('huiswerk')) {
    coverUrl = LABEL_BG_IMAGES.homework;
  } else if (lowerName.includes('boodschap') || lowerName.includes('winkel')) {
    coverUrl = LABEL_BG_IMAGES.grocery;
  } else if (lowerName.includes('plant') || lowerName.includes('tuin') || lowerName.includes('gras')) {
    coverUrl = LABEL_BG_IMAGES.garden;
  } else if (lowerName.includes('game') || lowerName.includes('spelen') || lowerName.includes('film') || lowerName.includes('relax')) {
    coverUrl = LABEL_BG_IMAGES.gaming;
  }

  // Priority layout styles
  const priorityStyles = {
    high: {
      border: 'border-l-4 border-rose-500 bg-rose-50/40',
      badge: 'bg-rose-100 text-rose-800 border-rose-200',
      label: 'Hoog 🔥',
    },
    medium: {
      border: 'border-l-4 border-amber-500 bg-amber-50/30',
      badge: 'bg-amber-100 text-amber-800 border-amber-200',
      label: 'Normaal ⚡',
    },
    low: {
      border: 'border-l-4 border-sky-500 bg-sky-50/20',
      badge: 'bg-sky-100 text-sky-800 border-sky-200',
      label: 'Laag 🍃',
    },
  };

  const activePriority = priorityStyles[task.priority];

  // Pick completing operator or default to first assignee
  const handleComplete = () => {
    const operator = currentUser || (task.assignedTo.length > 0 ? task.assignedTo[0] : '1');
    onMoveTask(task.id, 'done', 'completed', operator);
  };

  const handleFail = () => {
    const operator = currentUser || (task.assignedTo.length > 0 ? task.assignedTo[0] : '1');
    onMoveTask(task.id, 'done', 'failed', operator);
  };

  // Special layout styles for the Doing status
  if (task.status === 'doing') {
    return (
      <div
        id={`task-card-${task.id}`}
        className="group relative overflow-hidden rounded-2xl bg-indigo-600 text-white shadow-lg border-l-4 border-indigo-900 p-4 flex flex-col gap-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
      >
        {/* Soft geometric gradient overlay */}
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-gradient-to-br from-indigo-900 to-transparent" />
        
        {/* Top bar */}
        <div className="flex justify-between items-start relative z-10">
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/20 text-indigo-50 tracking-wide">
            #{taskLabel ? taskLabel.name.replace(/[\u0000-\u007F]/g, "")?.trim() || taskLabel.name : 'Huishouden'}
          </span>
          <div className="flex gap-1">
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider uppercase border border-white/25 text-white bg-black/30 backdrop-blur-xs">
              Mee Bezig ⚡
            </span>
            <button
              onClick={() => onDeleteTask(task.id)}
              className="p-1 rounded-full bg-white/10 hover:bg-rose-600 text-white transition-colors duration-200 cursor-pointer"
              title="Verwijder Taak"
            >
              <Trash2 size={11} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-1 relative z-10">
          <h4 className="font-bold text-sm leading-tight text-white tracking-tight">{task.name}</h4>
          {task.description && (
            <p className="text-xs text-indigo-100/90 leading-relaxed font-normal">
              {task.description}
            </p>
          )}
        </div>

        {/* Points & members */}
        <div className="flex items-center justify-between text-xs text-indigo-100 pt-2 border-t border-white/15 relative z-10 mt-auto">
          <span className="font-bold text-xs text-indigo-50 bg-indigo-500/50 px-2 py-0.5 rounded-md flex items-center gap-1">
            ⭐️ +{task.points} pt
          </span>
          
          <div className="flex -space-x-1.5 overflow-hidden">
            {assignedMembers.map((m) => (
              <div
                key={m.id}
                title={m.name}
                className={`relative inline-flex items-center justify-center h-6 w-6 rounded-full border border-indigo-500 text-xs font-bold shadow-xs select-none ${m.avatarColor}`}
              >
                <span>{m.avatarEmoji}</span>
              </div>
            ))}
            {assignedMembers.length === 0 && (
              <span className="text-[10px] text-indigo-200 italic">Iedereen</span>
            )}
          </div>
        </div>

        {/* Action controls */}
        <div className="mt-3 pt-3 border-t border-white/15 grid grid-cols-2 gap-2 text-xs relative z-10">
          <button
            onClick={handleComplete}
            className="py-1.5 px-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-black flex items-center justify-center gap-1 transition-all duration-200 hover:scale-[1.02] cursor-pointer shadow-sm"
            title="Klaar!"
          >
            <Check size={12} className="stroke-[3]" />
            <span>Klaar! 🎉</span>
          </button>
          <button
            onClick={handleFail}
            className="py-1.5 px-2 rounded-lg bg-indigo-500/50 hover:bg-indigo-500/80 text-white font-bold flex items-center justify-center gap-1 transition-all duration-200 hover:scale-[1.02] cursor-pointer"
            title="Niet gelukt / overgeslagen"
          >
            <X size={12} className="stroke-[3]" />
            <span>Niet af ❌</span>
          </button>
        </div>
      </div>
    );
  }

  // Done status card matching Geometric Balance done cards precisely
  if (task.status === 'done') {
    const isCompleted = task.outcome === 'completed';
    return (
      <div
        id={`task-card-${task.id}`}
        className="bg-white/80 rounded-xl border border-slate-200 p-4 flex flex-col gap-2.5 shadow-xs opacity-75 transition-all hover:opacity-100 hover:bg-white"
      >
        <div className="flex justify-between items-center text-slate-500 text-sm font-medium">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className={`inline-flex items-center justify-center h-5 w-5 rounded-full ${
              isCompleted ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            } shrink-0`}>
              {isCompleted ? <Check size={11} className="stroke-[3]" /> : <X size={11} className="stroke-[3]" />}
            </span>
            <span className="font-bold text-sm tracking-tight text-slate-700 line-through truncate">
              {task.name}
            </span>
          </div>

          <div className="flex -space-x-1.5 shrink-0 ml-1">
            {assignedMembers.map((m) => (
              <div
                key={m.id}
                title={m.name}
                className={`h-5 w-5 rounded-full border border-white text-[9px] flex items-center justify-center font-bold ${m.avatarColor}`}
              >
                <span>{m.avatarEmoji}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100">
          <span className="text-slate-400">
            {isCompleted ? 'Voltooid' : 'Niet voltooid'} Door:{' '}
            <span className="font-semibold text-slate-600">
              {task.completedBy ? members.find((m) => m.id === task.completedBy)?.name : 'Onbekend'}
            </span>
          </span>
          <span className={`font-black uppercase text-[10px] ${isCompleted ? 'text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded' : 'text-slate-400'}`}>
            {isCompleted ? `+${task.points} pt` : '0 pt'}
          </span>
        </div>

        {/* Restore control */}
        <button
          onClick={() => onMoveTask(task.id, 'doing')}
          className="w-full mt-1.5 py-1 text-[10px] rounded-md border border-slate-200 hover:bg-slate-50 text-slate-500 font-bold flex items-center justify-center gap-1 transition-colors duration-200 cursor-pointer"
        >
          <RotateCcw size={10} />
          <span>Zet terug naar Bezig</span>
        </button>
      </div>
    );
  }

  // Backlog status card with underlay gradient and sleek borders
  return (
    <div
      id={`task-card-${task.id}`}
      className={`group relative overflow-hidden rounded-2xl bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md border border-slate-250 flex flex-col ${activePriority.border}`}
    >
      {/* Soft color-based gradients for high quality depth overlay */}
      <div className={`absolute inset-0 opacity-5 pointer-events-none bg-gradient-to-br from-${task.priority === 'high' ? 'rose-500' : task.priority === 'medium' ? 'amber-500' : 'sky-500'} to-transparent`} />

      {/* Decorative Label Card Cover Picture */}
      <div className="relative h-28 w-full overflow-hidden">
        <img
          src={coverUrl}
          alt={task.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        {/* Soft dark-to-light gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Priority Badge over Cover */}
        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border border-white/20 text-white backdrop-blur-md bg-black/40">
          {activePriority.label}
        </span>

        {/* Action: Delete Task */}
        <button
          onClick={() => onDeleteTask(task.id)}
          className="absolute top-3 right-3 p-1.5 rounded-full bg-white/10 backdrop-blur-md text-white/85 hover:bg-rose-600 hover:text-white transition-colors duration-200 cursor-pointer"
          title="Verwijder Taak"
        >
          <Trash2 size={13} />
        </button>

        {/* Task Title over card bottom */}
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <p className="text-[10px] font-extrabold tracking-wide uppercase text-sky-200 opacity-95 flex items-center gap-1">
            <Tag size={10} />
            {taskLabel ? taskLabel.name : 'Huishouden'}
          </p>
          <h4 className="text-sm font-bold truncate tracking-tight text-white">{task.name}</h4>
        </div>
      </div>

      {/* Card Content body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        {task.description && (
          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
            {task.description}
          </p>
        )}

        {/* Points allocation display */}
        <div className="flex items-center justify-between text-xs text-slate-400 mt-auto pt-2 border-t border-slate-100">
          <span className="font-extrabold text-emerald-600 bg-emerald-50/70 border border-emerald-100/30 px-2 py-0.5 rounded-md flex items-center gap-1 text-[11px]">
            ⭐️ +{task.points} pt
          </span>
          
          {/* Linked People Avatars with absolute overlap */}
          <div className="flex -space-x-1.5 overflow-hidden">
            {assignedMembers.map((m) => (
              <div
                key={m.id}
                title={m.name}
                className={`relative inline-flex items-center justify-center h-6.5 w-6.5 rounded-full border-2 border-white text-[10px] font-bold shadow-xs select-none ${m.avatarColor}`}
              >
                <span>{m.avatarEmoji}</span>
              </div>
            ))}
            {assignedMembers.length === 0 && (
              <span className="text-[10px] text-slate-400 italic">Iedereen</span>
            )}
          </div>
        </div>

        {/* Bottom State Control Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
          <button
            onClick={() => onMoveTask(task.id, 'doing')}
            className="w-full py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors duration-200 cursor-pointer"
          >
            <Play size={12} fill="currentColor" />
            <span>Starten 🚀</span>
          </button>
        </div>
      </div>
    </div>
  );
};
