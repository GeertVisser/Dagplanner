/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Task, FamilyMember, TaskLabel, TaskTemplate, DailyBoard } from '../types';
import { TaskCard } from './TaskCard';
import { Plus, ClipboardList, Calendar, Sparkles, BookOpen, AlertCircle, Trash2, Edit } from 'lucide-react';

interface TaskBoardProps {
  board: DailyBoard | null;
  tasks: Task[];
  members: FamilyMember[];
  labels: TaskLabel[];
  templates: TaskTemplate[];
  onAddCustomTask: (taskData: Omit<Task, 'id' | 'status' | 'boardId'>) => void;
  onAddFromTemplate: (template: TaskTemplate, assignedTo: string[]) => void;
  onMoveTask: (taskId: string, newStatus: 'backlog' | 'doing' | 'done', outcome?: 'completed' | 'failed', completedBy?: string) => void;
  onDeleteTask: (taskId: string) => void;
  onInitializeBoard: () => void;
  selectedDate: string;
  onDateChange: (date: string) => void;
  currentUser: string;
}

export const TaskBoard: React.FC<TaskBoardProps> = ({
  board,
  tasks,
  members,
  labels,
  templates,
  onAddCustomTask,
  onAddFromTemplate,
  onMoveTask,
  onDeleteTask,
  onInitializeBoard,
  selectedDate,
  onDateChange,
  currentUser,
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'templates' | 'custom'>('templates');

  // Form states for completely custom chore
  const [customName, setCustomName] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [customPriority, setCustomPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [customLabels, setCustomLabels] = useState<string[]>([]);
  const [customAssignees, setCustomAssignees] = useState<string[]>([]);

  // Assignees picked for template insertions
  const [templateAssignees, setTemplateAssignees] = useState<Record<string, string[]>>({});

  const boardTasks = tasks.filter((t) => t.boardId === selectedDate);
  const backlogTasks = boardTasks.filter((t) => t.status === 'backlog');
  const doingTasks = boardTasks.filter((t) => t.status === 'doing');
  const doneTasks = boardTasks.filter((t) => t.status === 'done');

  // Submit completely new user-defined chore
  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;

    // Standard points conversion
    const pointValues = { low: 5, medium: 10, high: 20 };
    onAddCustomTask({
      name: customName,
      description: customDesc || undefined,
      priority: customPriority,
      labels: customLabels,
      assignedTo: customAssignees,
      points: pointValues[customPriority],
    });

    // Clear form
    setCustomName('');
    setCustomDesc('');
    setCustomLabels([]);
    setCustomAssignees([]);
    setShowAddModal(false);
  };

  const toggleLabel = (labelId: string) => {
    setCustomLabels((prev) =>
      prev.includes(labelId) ? prev.filter((id) => id !== labelId) : [...prev, labelId]
    );
  };

  const toggleAssignee = (memberId: string) => {
    setCustomAssignees((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const toggleTemplateAssignee = (templateId: string, memberId: string) => {
    setTemplateAssignees((prev) => {
      const current = prev[templateId] || [];
      const updated = current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId];
      return { ...prev, [templateId]: updated };
    });
  };

  const handleTemplateSelect = (template: TaskTemplate) => {
    const chosenAssignees = templateAssignees[template.id] || [];
    onAddFromTemplate(template, chosenAssignees);
    setShowAddModal(false);
  };

  // Human date translation helper
  const formatHumanDate = (dateStr: string) => {
    const parsed = new Date(dateStr);
    if (isNaN(parsed.getTime())) return dateStr;
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
    const formatted = parsed.toLocaleDateString('nl-NL', options);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  return (
    <div id="task-board-module" className="space-y-6">
      
      {/* Date Header Slider Selector */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
            <Calendar size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 leading-tight">
              {formatHumanDate(selectedDate)}
            </h2>
            <p className="text-xs text-gray-400">Verander de datum om opdrachten te plannen</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 rounded-xl text-sm font-medium border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-gray-50 text-gray-800"
          />
        </div>
      </div>

      {/* Board State Guard (Not Created Yet vs Kanban columns) */}
      {!board || !board.isCreated ? (
        <div className="bg-white rounded-3xl border border-dashed border-gray-200 p-12 text-center max-w-xl mx-auto flex flex-col items-center justify-center space-y-6 transition-all duration-300">
          
          {/* "groot Plus plaatje" representing board initiation */}
          <div className="relative group">
            <div className="absolute inset-0 bg-sky-200/40 rounded-full blur-xl scale-90 group-hover:scale-110 transition-transform duration-300" />
            <button
              onClick={onInitializeBoard}
              className="relative h-24 w-24 rounded-full bg-linear-to-tr from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-lg hover:rotate-90 hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <Plus size={44} className="stroke-[2.5]" />
            </button>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-gray-900">Geen takenbord voor deze dag</h3>
            <p className="text-sm text-gray-500 leading-relaxed max-w-sm">
              Er is nog geen takenbord geopend voor <b>{formatHumanDate(selectedDate)}</b>. Tik op de grote plus-knop om vandaag een fris bord te starten!
            </p>
          </div>

          <button
            onClick={onInitializeBoard}
            className="px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm shadow-md transition-all duration-200 cursor-pointer"
          >
            Nieuw Bord Starten 🚀
          </button>
        </div>
      ) : (
        /* Board Active Layout */
        <div className="space-y-6">
          
          {/* Floating dynamic motivator header */}
          <div className="bg-linear-to-r from-sky-500/10 via-indigo-500/10 to-transparent p-4 rounded-xl flex items-start gap-3 border border-sky-100/40">
            <Sparkles className="text-indigo-600 shrink-0 mt-0.5" size={18} />
            <div className="text-sm">
              <span className="font-semibold text-indigo-950">Dagelijkse Richtlijn: </span>
              <span className="text-indigo-900/80">
                {boardTasks.length === 0
                  ? 'Er zijn nog geen taken toegevoegd. Voeg snel taken toe met de knop beneden!'
                  : `Je hebt vandaag ${boardTasks.length} taken opstaan. Lucas en Emma, zet hem op!`}
              </span>
            </div>
          </div>

          {/* Kanban Columns */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* Sidebar: Family Stats */}
            <aside className="w-full lg:w-72 bg-white border border-slate-200 flex flex-col p-6 shrink-0 rounded-2xl shadow-sm self-stretch lg:self-start">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 font-display">Gezinsleden &amp; Punten</h2>
              <div className="space-y-6">
                {members.map((m) => {
                  const tasksToday = boardTasks.filter(t => t.assignedTo.includes(m.id)).length;
                  const memberPoints = tasks
                    .filter(t => t.status === 'done' && t.outcome === 'completed' && (t.completedBy === m.id || (!t.completedBy && t.assignedTo.includes(m.id))))
                    .reduce((sum, t) => sum + t.points, 0);

                  return (
                    <div key={m.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 text-base select-none ${m.avatarColor}`}>
                          {m.avatarEmoji}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-900">{m.name}</div>
                          <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                            {tasksToday} {tasksToday === 1 ? 'taak' : 'taken'} vandaag
                          </div>
                        </div>
                      </div>
                      <div className="text-xs font-black text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100/40">
                        {memberPoints} pt
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Weekly Reward matched to Geometric Balance visual styling */}
              <div className="mt-8 p-5 bg-indigo-900 rounded-2xl text-white relative overflow-hidden shadow-md">
                <div className="relative z-10 space-y-3">
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1">
                      Wekelijkse Beloning
                    </div>
                    <div className="text-sm font-black leading-snug">
                      Pannenkoeken &amp; Film! 🥞🎬
                    </div>
                  </div>
                  
                  {(() => {
                    const totalPoints = tasks
                      .filter(t => t.status === 'done' && t.outcome === 'completed')
                      .reduce((sum, t) => sum + t.points, 0);
                    const goal = 50;
                    const pct = Math.min((totalPoints / goal) * 100, 100);
                    const left = Math.max(goal - totalPoints, 0);
                    return (
                      <div>
                        <div className="w-full bg-white/20 h-1.5 rounded-full mt-2 overflow-hidden">
                          <div className="bg-white h-full transition-all duration-350" style={{ width: `${pct}%` }}></div>
                        </div>
                        <div className="text-[10px] mt-2 font-medium">
                          {left > 0 ? `Nog ${left} punten te gaan` : 'Doel bereikt! 🎉'}
                        </div>
                      </div>
                    );
                  })()}
                </div>
                <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-white/10 rounded-full"></div>
              </div>
            </aside>

            {/* Columns Grid on Right */}
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 items-start self-stretch">
              
              {/* Column 1: Backlog */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col min-h-[500px] shadow-sm">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-slate-500 text-xs tracking-wider uppercase font-display">
                      Backlog ({backlogTasks.length})
                    </h3>
                  </div>
                  
                  {/* Styled Add Task Button */}
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-bold text-[10px] uppercase tracking-wider hover:bg-indigo-100 transition-colors cursor-pointer"
                    title="Nieuwe Taak"
                  >
                    <span>+</span> Taak
                  </button>
                </div>

                {/* Backlog cards rendering */}
                <div className="space-y-4 flex-1">
                  {backlogTasks.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-12 text-center text-slate-400">
                      <ClipboardList size={32} className="opacity-40 stroke-1 mb-2" />
                      <p className="text-xs">Geen taken in Backlog</p>
                      <button
                        onClick={() => setShowAddModal(true)}
                        className="mt-2 text-[11px] text-indigo-600 font-bold hover:underline"
                      >
                        + Voeg eentje toe
                      </button>
                    </div>
                  ) : (
                    backlogTasks.map((t) => (
                      <TaskCard
                        key={t.id}
                        task={t}
                        members={members}
                        labels={labels}
                        onMoveTask={onMoveTask}
                        onDeleteTask={onDeleteTask}
                        currentUser={currentUser}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Column 2: Doing */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col min-h-[500px] shadow-sm">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-indigo-600 text-xs tracking-wider uppercase font-display">
                      Nu Bezig ({doingTasks.length})
                    </h3>
                  </div>
                  <span className="flex h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse" />
                </div>

                {/* Doing cards rendering */}
                <div className="space-y-4 flex-1">
                  {doingTasks.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-12 text-center text-slate-400">
                      <Sparkles size={32} className="opacity-40 stroke-1 mb-2" />
                      <p className="text-xs">Geen actieve taken op dit moment</p>
                    </div>
                  ) : (
                    doingTasks.map((t) => (
                      <TaskCard
                        key={t.id}
                        task={t}
                        members={members}
                        labels={labels}
                        onMoveTask={onMoveTask}
                        onDeleteTask={onDeleteTask}
                        currentUser={currentUser}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Column 3: Done */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col min-h-[500px] shadow-sm">
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-emerald-600 text-xs tracking-wider uppercase font-display">
                      Klaar ({doneTasks.length})
                    </h3>
                  </div>
                  <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>

                {/* Done/Archived cards rendering */}
                <div className="space-y-4 flex-1">
                  {doneTasks.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center py-12 text-center text-slate-400">
                      <BookOpen size={32} className="opacity-40 stroke-1 mb-2" />
                      <p className="text-xs">De aflegstapel is leeg</p>
                    </div>
                  ) : (
                    doneTasks.map((t) => (
                      <TaskCard
                        key={t.id}
                        task={t}
                        members={members}
                        labels={labels}
                        onMoveTask={onMoveTask}
                        onDeleteTask={onDeleteTask}
                        currentUser={currentUser}
                      />
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Add Task Dialog/Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-gray-100 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="bg-gray-900 text-white p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold">Taak toevoegen</h3>
                <p className="text-xs text-gray-400">Kies uit een bewaarde taak of maak een nieuwe direct aan</p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-400 hover:text-white text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Switch Tabs */}
            <div className="flex border-b border-gray-100 bg-gray-50/50">
              <button
                onClick={() => setActiveTab('templates')}
                className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'templates'
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                🗂️ Kies uit bewaarde taken
              </button>
              <button
                onClick={() => setActiveTab('custom')}
                className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'custom'
                    ? 'border-sky-600 text-sky-700'
                    : 'border-transparent text-gray-500 hover:text-gray-800'
                }`}
              >
                ✍️ Nieuwe taak ontwerpen
              </button>
            </div>

            {/* Scrollable Modal Content */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {activeTab === 'templates' ? (
                /* Templates lists */
                <div className="space-y-4">
                  {templates.length === 0 ? (
                    <p className="text-center text-gray-400 py-6 text-sm">Geen bewaarde sjablonen beschikbaar.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {templates.map((tpl) => {
                        const matchedLabel = labels.find((l) => tpl.labels.includes(l.id));
                        const chosenForTpl = templateAssignees[tpl.id] || [];
                        
                        return (
                          <div
                            key={tpl.id}
                            className="bg-gray-50 rounded-2xl p-4 border border-gray-100 flex flex-col justify-between hover:border-sky-200 hover:bg-sky-50/10 transition-colors"
                          >
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[10px] uppercase tracking-wide font-bold text-gray-405">
                                  {matchedLabel?.name || 'Huishouden'}
                                </span>
                                <span className="font-bold text-xs text-emerald-600 bg-white border border-emerald-100 px-2 py-0.5 rounded-full">
                                  ⭐️ +{tpl.points} pnt
                                </span>
                              </div>
                              <h4 className="font-bold text-sm text-gray-900">{tpl.name}</h4>
                              {tpl.description && (
                                <p className="text-xs text-gray-500 line-clamp-2 mt-1">{tpl.description}</p>
                              )}

                              {/* Member Quick Select Inside Temp Card */}
                              <div className="mt-3.5 pt-3 border-t border-gray-200/50">
                                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Koppel aan gezinsleden:</p>
                                <div className="flex gap-1.5 flex-wrap">
                                  {members.map((m) => {
                                    const isSel = chosenForTpl.includes(m.id);
                                    return (
                                      <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => toggleTemplateAssignee(tpl.id, m.id)}
                                        className={`px-2 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1 border transition-all cursor-pointer ${
                                          isSel
                                            ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
                                            : 'bg-white border-gray-250 text-gray-700 hover:bg-gray-100'
                                        }`}
                                      >
                                        <span>{m.avatarEmoji}</span>
                                        <span>{m.name}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => handleTemplateSelect(tpl)}
                              disabled={chosenForTpl.length === 0}
                              className={`mt-4 py-2 px-3 rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                chosenForTpl.length > 0
                                  ? 'bg-gray-900 hover:bg-gray-800 text-white'
                                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              <Plus size={14} />
                              <span>Op bord zetten</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                /* Custom Form */
                <form onSubmit={handleCreateCustom} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 tracking-wide uppercase">Naam van de taak *</label>
                    <input
                      type="text"
                      required
                      placeholder="Bijv. Kattenbak schoonmaken..."
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-700 tracking-wide uppercase">Omschrijving / Uitleg (optioneel)</label>
                    <textarea
                      rows={2}
                      placeholder="Bijv. Graaf de vulling om en doe de zak in de vuilnis..."
                      value={customDesc}
                      onChange={(e) => setCustomDesc(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-200 focus:outline-hidden focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Priority pick */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 tracking-wide uppercase">Prioriteit *</label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['low', 'medium', 'high'] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setCustomPriority(p)}
                            className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              customPriority === p
                                ? 'border-sky-600 bg-sky-50/40 text-sky-700 ring-2 ring-sky-500/15'
                                : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                            }`}
                          >
                            {p === 'low' ? 'Laag (5p)' : p === 'medium' ? 'Normaal (10p)' : 'Hoog (20p)'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Choose label */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 tracking-wide uppercase">Label / Categorie</label>
                      <div className="flex flex-wrap gap-1.5">
                        {labels.map((lbl) => {
                          const isSel = customLabels.includes(lbl.id);
                          return (
                            <button
                              key={lbl.id}
                              type="button"
                              onClick={() => toggleLabel(lbl.id)}
                              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                isSel
                                  ? 'bg-slate-900 border-slate-900 text-white'
                                  : 'bg-white border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              {lbl.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Complete member picker for custom card */}
                  <div className="space-y-2 pt-2 border-t border-gray-100">
                    <label className="text-xs font-bold text-gray-700 tracking-wide uppercase">Koppel aan gezinsleden *</label>
                    <div className="flex gap-2 flex-wrap">
                      {members.map((m) => {
                        const isSel = customAssignees.includes(m.id);
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => toggleAssignee(m.id)}
                            className={`px-3 py-2 rounded-xl border font-bold text-sm tracking-tight flex items-center gap-2 transition-all cursor-pointer ${
                              isSel
                                ? 'bg-sky-600 border-sky-600 text-white shadow-md'
                                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            <span className="text-lg">{m.avatarEmoji}</span>
                            <span>{m.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    {customAssignees.length === 0 && (
                      <p className="text-[10px] text-rose-500">Let op: koppel tenminste één gezinslid!</p>
                    )}
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 cursor-pointer"
                    >
                      Annuleren
                    </button>
                    <button
                      type="submit"
                      disabled={!customName || customAssignees.length === 0}
                      className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer ${
                        customName && customAssignees.length > 0
                          ? 'bg-sky-600 hover:bg-sky-700 shadow-md'
                          : 'bg-gray-300 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Taak toevoegen 🚀
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
