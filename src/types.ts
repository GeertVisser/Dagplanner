/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TaskPriority = 'low' | 'medium' | 'high';

export interface FamilyMember {
  id: string;
  name: string;
  avatarEmoji: string;
  avatarColor: string; // Tailwind bg color class
  avatarUrl?: string; // Optional custom photo
}

export interface TaskLabel {
  id: string;
  name: string;
  color: string; // Tailwind text/bg color class pair
  bgKeyword: string; // Used to search/match beautiful Unsplash background images (f.e., 'kitchen', 'cleaning')
}

export interface Task {
  id: string;
  name: string;
  description?: string;
  priority: TaskPriority;
  labels: string[]; // Label IDs
  assignedTo: string[]; // FamilyMember IDs
  status: 'backlog' | 'doing' | 'done';
  outcome?: 'completed' | 'failed'; // Completed or Not done
  boardId: string; // Format: 'YYYY-MM-DD'
  points: number;
  completedAt?: string; // ISO string
  completedBy?: string; // FamilyMember ID who finished/archived it
}

export interface TaskTemplate {
  id: string;
  name: string;
  description?: string;
  priority: TaskPriority;
  labels: string[]; // Label IDs
  points: number;
}

export interface DailyBoard {
  id: string; // 'YYYY-MM-DD'
  isCreated: boolean;
  notes?: string;
}

export interface WeeklyReward {
  id: string; // e.g., '2026-W24'
  rewardTitle: string;
  pointsGoal: number;
  winnerId: string | null;
  status: 'active' | 'claimed';
}
