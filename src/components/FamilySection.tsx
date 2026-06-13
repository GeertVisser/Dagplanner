/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FamilyMember, TaskTemplate, TaskLabel } from '../types';
import { AVATAR_COLORS } from '../data';
import { UserPlus, UserCheck, Trash2, Plus, Edit3, Save, Check, Bookmark, Heart } from 'lucide-react';

interface FamilySectionProps {
  members: FamilyMember[];
  templates: TaskTemplate[];
  labels: TaskLabel[];
  onUpdateMember: (id: string, name: string, emoji: string, color: string) => void;
  onAddMember: (name: string, emoji: string, color: string) => void;
  onRemoveMember: (id: string) => void;
  onAddTemplate: (tpl: Omit<TaskTemplate, 'id'>) => void;
  onRemoveTemplate: (id: string) => void;
}

export const FamilySection: React.FC<FamilySectionProps> = ({
  members,
  templates,
  labels,
  onUpdateMember,
  onAddMember,
  onRemoveMember,
  onAddTemplate,
  onRemoveTemplate,
}) => {
  // Member edit states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmoji, setEditEmoji] = useState('👦');
  const [editColor, setEditColor] = useState(AVATAR_COLORS[0]);

  // Member add states
  const [addName, setAddName] = useState('');
  const [addEmoji, setAddEmoji] = useState('👦');
  const [addColor, setAddColor] = useState(AVATAR_COLORS[0]);

  // Template add states
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');
  const [tplPriority, setTplPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [tplLabel, setTplLabel] = useState<string>(labels[0]?.id || '');

  const EMOJI_OPTIONS = ['👨', '👩', '👦', '👧', '👴', '👵', '👶', '🐱', '🐶', '🦄', '🦖', '🦊', '🦁', '🐼'];

  // Start editing a family member
  const handleStartEdit = (m: FamilyMember) => {
    setEditingId(m.id);
    setEditName(m.name);
    setEditEmoji(m.avatarEmoji);
    setEditColor(m.avatarColor);
  };

  // Save family member update
  const handleSaveEdit = (id: string) => {
    if (!editName.trim()) return;
    onUpdateMember(id, editName.trim(), editEmoji, editColor);
    setEditingId(null);
  };

  // Add brand new family member
  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) return;
    onAddMember(addName.trim(), addEmoji, addColor);
    setAddName('');
    setAddEmoji('👦');
  };

  // Save new reusable task template
  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tplName.trim()) return;
    
    const pointValues = { low: 5, medium: 10, high: 20 };
    onAddTemplate({
      name: tplName.trim(),
      description: tplDesc.trim() || undefined,
      priority: tplPriority,
      labels: tplLabel ? [tplLabel] : [],
      points: pointValues[tplPriority],
    });

    setTplName('');
    setTplDesc('');
  };

  return (
    <div id="family-section-module" className="space-y-8">
      
      {/* Upper Layout: Stored templates & new template additions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Manage Family Members Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight">👨‍👩‍👧‍ Gezinsleden bewerken</h3>
              <p className="text-xs text-gray-400">Pas namen en gezichten aan of voeg nieuwe gezinsleden toe.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {members.map((m) => {
                const isEditing = editingId === m.id;
                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-2xl border flex flex-col justify-between transition-all duration-200 ${
                      isEditing ? 'border-sky-500 bg-sky-50/10' : 'border-gray-100 bg-gray-50/50'
                    }`}
                  >
                    {isEditing ? (
                      /* Editing Form */
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full px-3 py-1.5 text-xs rounded-xl border border-gray-200 bg-white"
                          />
                        </div>

                        {/* Emoji choice */}
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Kies gezicht:</p>
                          <div className="flex flex-wrap gap-1">
                            {EMOJI_OPTIONS.map((e) => (
                              <button
                                key={e}
                                type="button"
                                onClick={() => setEditEmoji(e)}
                                className={`h-6 w-6 rounded-md text-sm flex items-center justify-center transition-all ${
                                  editEmoji === e ? 'bg-sky-500 text-white scale-110' : 'bg-white hover:bg-gray-100'
                                }`}
                              >
                                {e}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Color choice */}
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Kies kleur:</p>
                          <div className="flex gap-1">
                            {AVATAR_COLORS.map((col, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setEditColor(col)}
                                className={`h-5 w-5 rounded-full border border-gray-300 transition-all ${col} ${
                                  editColor === col ? 'ring-2 ring-sky-500 ring-offset-1 scale-110' : ''
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 justify-end pt-2">
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-2.5 py-1 text-[10px] font-bold hover:bg-gray-100 rounded-md text-gray-500 cursor-pointer"
                          >
                            Annuleer
                          </button>
                          <button
                            onClick={() => handleSaveEdit(m.id)}
                            className="px-3 py-1 bg-sky-600 hover:bg-sky-700 text-white text-[10px] font-bold rounded-md flex items-center gap-1 cursor-pointer"
                          >
                            <Save size={10} /> Opslaan
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Display state */
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`h-11 w-11 rounded-full text-2xl flex items-center justify-center border shadow-xs select-none ${m.avatarColor}`}>
                            {m.avatarEmoji}
                          </div>
                          <div>
                            <h4 className="font-extrabold text-sm text-gray-900">{m.name}</h4>
                            <span className="text-[10px] text-gray-400 font-medium">Actief lid</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleStartEdit(m)}
                            className="p-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-800 transition-colors cursor-pointer"
                            title="Bewerk Gezinslid"
                          >
                            <Edit3 size={12} />
                          </button>
                          {members.length > 2 && (
                            <button
                              onClick={() => onRemoveMember(m.id)}
                              className="p-1.5 rounded-lg border border-rose-100 text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors cursor-pointer"
                              title="Verwijder Gezinslid"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Create New Member Form */}
          <form onSubmit={handleAddMember} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight">➕ Gezinslid toevoegen</h3>
              <p className="text-xs text-gray-400">Vergroot je gezinstakenbord met een nieuw lid!</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Naam</label>
                <input
                  type="text"
                  required
                  placeholder="Zusje, Broertje, Opa..."
                  value={addName}
                  onChange={(e) => setAddName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-200"
                />
              </div>

              {/* Emoji choice */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Gezicht / Avatar</label>
                <div className="flex flex-wrap gap-1 bg-gray-50 p-2 rounded-xl">
                  {EMOJI_OPTIONS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => setAddEmoji(e)}
                      className={`h-6 w-6 rounded-md text-sm flex items-center justify-center transition-all ${
                        addEmoji === e ? 'bg-sky-600 text-white scale-110' : 'hover:bg-gray-200'
                      }`}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Color Select */}
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Achtergrondkleur:</span>
              <div className="flex gap-1.5">
                {AVATAR_COLORS.map((col, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAddColor(col)}
                    className={`h-5 w-5 rounded-full border border-gray-300 transition-all ${col} ${
                      addColor === col ? 'ring-2 ring-sky-600 ring-offset-1 scale-110' : ''
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!addName}
                className={`py-2 px-4 rounded-xl text-xs font-bold text-white flex items-center gap-1 cursor-pointer ${
                  addName ? 'bg-sky-600 hover:bg-sky-700 shadow-sm' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <UserPlus size={13} /> Voeg gezinslid toe
              </button>
            </div>
          </form>
        </div>

        {/* Saved Templates Column */}
        <div className="space-y-6">
          
          {/* Create new Template */}
          <form onSubmit={handleAddTemplate} className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-gray-900 tracking-tight">📋 Bewaarde taak opslaan</h3>
              <p className="text-xs text-gray-400">Sluit herbruikbare taken op die je vaker wilt herhalen.</p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Taak Titel</label>
                <input
                  type="text"
                  required
                  placeholder="Bijv. Kattenbak schoonmaken..."
                  value={tplName}
                  onChange={(e) => setTplName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Beschrijving (optioneel)</label>
                <textarea
                  placeholder="Korte uitleg..."
                  rows={2}
                  value={tplDesc}
                  onChange={(e) => setTplDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Moeilijkheid</label>
                  <select
                    value={tplPriority}
                    onChange={(e) => setTplPriority(e.target.value as any)}
                    className="w-full p-2 bg-white rounded-xl border border-gray-200"
                  >
                    <option value="low">Makkelijk (5p)</option>
                    <option value="medium">Normaal (10p)</option>
                    <option value="high">Moeilijk (20p)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Categorie / Label</label>
                  <select
                    value={tplLabel}
                    onChange={(e) => setTplLabel(e.target.value)}
                    className="w-full p-2 bg-white rounded-xl border border-gray-200"
                  >
                    {labels.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!tplName}
              className={`w-full mt-4 py-2 px-3 rounded-xl text-xs font-bold text-white text-center flex items-center justify-center gap-1 cursor-pointer ${
                tplName ? 'bg-sky-600 hover:bg-sky-700 shadow-md' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Bookmark size={13} />
              Save in Catalogus
            </button>
          </form>

        </div>

      </div>

      {/* Footer Template Repository Management */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-xs">
        <div>
          <h3 className="text-base font-extrabold text-gray-900 tracking-tight">📚 Standaard Taak catalogus</h3>
          <p className="text-xs text-gray-400">Overzicht van alle opgeslagen taken die op elk dagbord geladen kunnen worden.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
          {templates.map((tpl) => {
            const labelFound = labels.find((l) => tpl.labels.includes(l.id));
            return (
              <div
                key={tpl.id}
                className="bg-gray-50/50 hover:bg-white rounded-2xl p-4 border border-gray-100/80 flex items-start justify-between gap-4 transition-all"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
                      {labelFound ? labelFound.name : 'Huishouden'}
                    </span>
                    <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 border border-emerald-100/40 px-1.5 py-0.2 rounded-full">
                      +{tpl.points} pnt
                    </span>
                  </div>
                  <h4 className="font-bold text-xs text-gray-900 truncate">{tpl.name}</h4>
                  {tpl.description && (
                    <p className="text-[11px] text-gray-500 line-clamp-2 leading-relaxed">{tpl.description}</p>
                  )}
                </div>

                <button
                  onClick={() => onRemoveTemplate(tpl.id)}
                  className="p-1 px-1.5 rounded-lg border border-rose-100 text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition"
                  title="Verwijder Template"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
