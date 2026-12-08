import { useState } from 'react';
import { Check, Plus, Trash2, Package } from 'lucide-react';
import type { Task } from '../types';
import { UNITS } from '../lib/calc';

interface Props {
  tasks: Task[];
  onToggle: (id: string) => void;
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
  onSelectForMaterials: (id: string) => void;
  activeTaskId: string | null;
  onAddMaterial: (taskId: string, m: { name: string; unit: string; perM2: number | null; fixedQty: number; useWall: boolean }) => void;
}

interface MaterialDraft {
  name: string;
  unit: string;
  perM2: string;
  fixedQty: string;
  useWall: boolean;
}

const emptyDraft: MaterialDraft = { name: '', unit: 'stuks', perM2: '', fixedQty: '', useWall: false };

export default function TaskChecklist({
  tasks,
  onToggle,
  onAdd,
  onRemove,
  onSelectForMaterials,
  activeTaskId,
  onAddMaterial,
}: Props) {
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<MaterialDraft>(emptyDraft);

  const submitTask = () => {
    const name = newName.trim();
    if (!name) return;
    onAdd(name);
    setNewName('');
  };

  const saveMaterial = (taskId: string) => {
    const name = draft.name.trim();
    if (!name) return;
    const perM2 = draft.perM2.trim() === '' ? null : Number(draft.perM2.replace(',', '.'));
    const fixedQty = draft.fixedQty.trim() === '' ? 0 : Number(draft.fixedQty.replace(',', '.'));
    if (perM2 !== null && (!Number.isFinite(perM2) || perM2 <= 0)) return;
    if (!Number.isFinite(fixedQty) || fixedQty < 0) return;
    onAddMaterial(taskId, { name, unit: draft.unit, perM2, fixedQty, useWall: draft.useWall });
    setDraft(emptyDraft);
    setEditingId(null);
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Klussen</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {tasks.filter((t) => t.done).length}/{tasks.length} afgevinkt
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitTask();
        }}
        className="flex flex-wrap items-center gap-2"
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Eigen klus toevoegen..."
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 active:scale-95"
        >
          <Plus className="h-4 w-4" /> Toevoegen
        </button>
      </form>

      {tasks.length > 0 && (
        <ul className="mt-5 space-y-2.5">
          {tasks.map((task) => {
            const isActive = task.id === activeTaskId;
            return (
              <li
                key={task.id}
                className={`rounded-xl border p-3 transition ${
                  isActive ? 'border-emerald-400 bg-emerald-50/60 ring-1 ring-emerald-200' : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggle(task.id)}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition ${
                      task.done
                        ? 'border-emerald-500 bg-emerald-500 text-white'
                        : 'border-slate-300 bg-white hover:border-emerald-400'
                    }`}
                    title={task.done ? 'Af vinken' : 'Afvinken'}
                  >
                    {task.done && <Check className="h-4 w-4" strokeWidth={3} />}
                  </button>
                  <span
                    className={`flex-1 text-sm font-medium ${
                      task.done ? 'text-slate-400 line-through' : 'text-slate-800'
                    }`}
                  >
                    {task.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectForMaterials(task.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                    title="Materialen en berekening bekijken"
                  >
                    <Package className="h-3.5 w-3.5" />
                    {isActive ? 'Actief' : 'Materialen'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(task.id)}
                    className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    title="Klus verwijderen"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {isActive && (
                  <div className="mt-3 border-t border-emerald-100 pt-3">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                      Materialen van deze klus
                    </p>
                    <ul className="space-y-1.5">
                      {task.materials.map((m) => (
                        <li key={m.id} className="flex items-center gap-2 text-sm text-slate-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                          <span className="flex-1">{m.name}</span>
                          <span className="text-xs text-slate-400">{m.unit}</span>
                        </li>
                      ))}
                      {task.materials.length === 0 && (
                        <li className="text-sm text-slate-400">Nog geen materialen.</li>
                      )}
                    </ul>
                    {editingId === task.id ? (
                      <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3">
                        <input
                          value={draft.name}
                          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                          placeholder="Materiaalnaam"
                          className="w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-emerald-500"
                        />
                        <div className="flex flex-wrap gap-2">
                          <select
                            value={draft.unit}
                            onChange={(e) => setDraft({ ...draft, unit: e.target.value })}
                            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-emerald-500"
                          >
                            {UNITS.map((u) => (
                              <option key={u} value={u}>{u}</option>
                            ))}
                          </select>
                          <input
                            value={draft.perM2}
                            onChange={(e) => setDraft({ ...draft, perM2: e.target.value })}
                            placeholder="per m² (optioneel)"
                            inputMode="decimal"
                            className="w-28 rounded-md border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-emerald-500"
                          />
                          <input
                            value={draft.fixedQty}
                            onChange={(e) => setDraft({ ...draft, fixedQty: e.target.value })}
                            placeholder="vaste hoeveelheid"
                            inputMode="decimal"
                            className="w-32 rounded-md border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-emerald-500"
                          />
                        </div>
                        <label className="flex items-center gap-2 text-sm text-slate-600">
                          <input
                            type="checkbox"
                            checked={draft.useWall}
                            onChange={(e) => setDraft({ ...draft, useWall: e.target.checked })}
                            className="h-4 w-4 accent-emerald-600"
                          />
                          Berekenen op muuroppervlak (i.p.v. vloer)
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => saveMaterial(task.id)}
                            className="rounded-md bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                          >
                            Opslaan
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setDraft(emptyDraft);
                            }}
                            className="rounded-md bg-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-300"
                          >
                            Annuleren
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(task.id);
                          setDraft(emptyDraft);
                        }}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 transition hover:text-emerald-900"
                      >
                        <Plus className="h-3.5 w-3.5" /> Eigen materiaal toevoegen
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
