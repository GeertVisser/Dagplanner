/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FamilyMember, TaskLabel, TaskTemplate, Task, DailyBoard, WeeklyReward } from './types';

// Predefined colors for avatars
export const AVATAR_COLORS = [
  'bg-emerald-100 text-emerald-800 border-emerald-300',
  'bg-sky-100 text-sky-800 border-sky-300',
  'bg-amber-100 text-amber-800 border-amber-300',
  'bg-rose-100 text-rose-800 border-rose-300',
  'bg-violet-100 text-violet-800 border-violet-300',
  'bg-orange-100 text-orange-800 border-orange-300',
];

export const INITIAL_MEMBERS: FamilyMember[] = [
  { id: '1', name: 'Papa', avatarEmoji: '👨', avatarColor: 'bg-sky-100 text-sky-800 border-sky-300' },
  { id: '2', name: 'Mama', avatarEmoji: '👩', avatarColor: 'bg-rose-100 text-rose-800 border-rose-300' },
  { id: '3', name: 'Lucas', avatarEmoji: '👦', avatarColor: 'bg-emerald-100 text-emerald-800 border-emerald-300' },
  { id: '4', name: 'Emma', avatarEmoji: '👧', avatarColor: 'bg-amber-100 text-amber-800 border-amber-300' },
];

export const INITIAL_LABELS: TaskLabel[] = [
  { id: 'l1', name: 'Keuken 🍳', color: 'bg-amber-100 text-amber-800 hover:bg-amber-200 border-amber-200', bgKeyword: 'kitchen' },
  { id: 'l2', name: 'Schoonmaken 🧹', color: 'bg-violet-100 text-violet-800 hover:bg-violet-200 border-violet-200', bgKeyword: 'cleaning' },
  { id: 'l3', name: 'Huiswerk 📚', color: 'bg-blue-100 text-blue-800 hover:bg-blue-200 border-blue-200', bgKeyword: 'homework' },
  { id: 'l4', name: 'Huisdier 🐾', color: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 border-emerald-200', bgKeyword: 'dog' },
  { id: 'l5', name: 'Ontspanning 🎮', color: 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200 border-indigo-200', bgKeyword: 'gaming' },
  { id: 'l6', name: 'Tuin 🌳', color: 'bg-green-100 text-green-800 hover:bg-green-200 border-green-200', bgKeyword: 'garden' },
  { id: 'l7', name: 'Boodschappen 🧺', color: 'bg-pink-100 text-pink-800 hover:bg-pink-200 border-pink-200', bgKeyword: 'grocery' },
];

// Beautiful high-quality royalty free Unsplash images matched with label bgKeywords
export const LABEL_BG_IMAGES: Record<string, string> = {
  kitchen: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=400&q=80',
  cleaning: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=400&q=80',
  homework: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=400&q=80',
  dog: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80',
  gaming: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=400&q=80',
  garden: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=400&q=80',
  grocery: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
  default: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80', // elegant pattern
};

export const INITIAL_TEMPLATES: TaskTemplate[] = [
  { id: 't1', name: 'Vaatwasser uitruimen', description: 'Ruim alle schone borden, bekers en bestek op in de juiste kastjes.', priority: 'medium', labels: ['l1'], points: 10 },
  { id: 't2', name: 'Hond uitlaten', description: 'Maak een rondje van minimaal 15 minuten door de buurt.', priority: 'low', labels: ['l4'], points: 5 },
  { id: 't3', name: 'Kamer opruimen', description: 'Speelgoed in de kisten, kleren in de kast en bureau leegmaken.', priority: 'high', labels: ['l2'], points: 15 },
  { id: 't4', name: 'Huiswerk maken', description: 'Maak je huiswerk voor school en leg je boeken klaar voor morgen.', priority: 'medium', labels: ['l3'], points: 10 },
  { id: 't5', name: 'Tafel dekken', description: 'Dek de tafel voor het avondeten: borden, bestek en glazen klaarzetten.', priority: 'low', labels: ['l1'], points: 5 },
  { id: 't6', name: 'Vuilniszak wegbrengen', description: 'Grijze zak in de container gooien en nieuwe zak erin doen.', priority: 'low', labels: ['l2'], points: 5 },
  { id: 't7', name: 'Planten water geven', description: 'Geef alle kamerplanten en eventueel de bloemen in de tuin wat water.', priority: 'low', labels: ['l6'], points: 5 },
  { id: 't8', name: 'Familie Spelletjesavond regelen', description: 'Kies een leuk bordspel en zet lekkere hapjes en drankjes klaar.', priority: 'medium', labels: ['l5'], points: 10 },
];

export const getTodayKey = (): string => {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getYesterdayKey = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const INITIAL_BOARDS: DailyBoard[] = [
  { id: getTodayKey(), isCreated: true, notes: 'Fijne zaterdag! Laten we het huis lekker fris maken.' },
  { id: getYesterdayKey(), isCreated: true, notes: 'Gisteren was een productieve dag!' }
];

export const INITIAL_TASKS: Task[] = [
  // Today's board tasks
  {
    id: 'task-1',
    name: 'Vaatwasser uitruimen',
    description: 'Ruim alle schone borden, bekers en bestek op in de juiste kastjes.',
    priority: 'medium',
    labels: ['l1'],
    assignedTo: ['3'], // Lucas
    status: 'doing',
    boardId: getTodayKey(),
    points: 10
  },
  {
    id: 'task-2',
    name: 'Hond uitlaten',
    description: 'Maak een rondje van minimaal 15 minuten door de buurt.',
    priority: 'low',
    labels: ['l4'],
    assignedTo: ['4', '1'], // Emma & Papa
    status: 'backlog',
    boardId: getTodayKey(),
    points: 5
  },
  {
    id: 'task-3',
    name: 'Kamer opruimen',
    description: 'Speelgoed in de kisten, kleren in de kast en bureau leegmaken.',
    priority: 'high',
    labels: ['l2'],
    assignedTo: ['3'], // Lucas
    status: 'backlog',
    boardId: getTodayKey(),
    points: 15
  },
  {
    id: 'task-4',
    name: 'Tafel dekken',
    description: 'Borden en glazen klaarzetten voor het avondeten.',
    priority: 'low',
    labels: ['l1'],
    assignedTo: ['4'], // Emma
    status: 'done',
    outcome: 'completed',
    boardId: getTodayKey(),
    points: 5,
    completedAt: new Date().toISOString(),
    completedBy: '4'
  },
  // Yesterday's board tasks
  {
    id: 'task-y1',
    name: 'Huiswerk maken',
    description: 'Wiskunde paragraaf 4 afmaken en woordjes leren.',
    priority: 'medium',
    labels: ['l3'],
    assignedTo: ['3'],
    status: 'done',
    outcome: 'completed',
    boardId: getYesterdayKey(),
    points: 10,
    completedAt: new Date(Date.now() - 86450000).toISOString(),
    completedBy: '3'
  },
  {
    id: 'task-y2',
    name: 'Vuilniszak wegbrengen',
    description: 'Gooi de vuilniszak in de ondergrondse container.',
    priority: 'low',
    labels: ['l2'],
    assignedTo: ['3'],
    status: 'done',
    outcome: 'failed', // Failed chore to show off stats!
    boardId: getYesterdayKey(),
    points: 5,
    completedAt: new Date(Date.now() - 86420000).toISOString(),
    completedBy: '3'
  },
  {
    id: 'task-y3',
    name: 'Planten water geven',
    description: 'Zowel binnen als buiten planten.',
    priority: 'low',
    labels: ['l6'],
    assignedTo: ['4'],
    status: 'done',
    outcome: 'completed',
    boardId: getYesterdayKey(),
    points: 5,
    completedAt: new Date(Date.now() - 86400000).toISOString(),
    completedBy: '4'
  }
];

export const INITIAL_REWARDS: WeeklyReward[] = [
  {
    id: '2026-W24',
    rewardTitle: 'De weekwinnaar mag pannenkoeken kiezen en de film van zaterdagavond bepalen! 🥞🎬',
    pointsGoal: 50,
    winnerId: null,
    status: 'active'
  }
];
