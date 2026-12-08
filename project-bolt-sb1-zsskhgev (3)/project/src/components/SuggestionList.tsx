import { useState } from 'react';
import { Check, Plus, Trash2, Home, TreePine, X } from 'lucide-react';
import type { Location } from '../types';
import { uid } from '../lib/utils';

interface Props {
  title: string;
  suggestions: { name: string; location: Location }[];
  selected: { id: string; name: string; location: Location }[];
  onToggle: (sugg: { name: string; location: Location }) => void;
  onAdd: (name: string, location: Location) => void;
  onRemove: (id: string) => void;
  accent: 'blue' | 'amber';
}

const locationLabel: Record<Location, string> = { inside: 'Binnen', outside: 'Buiten' };

export default function SuggestionList({
  title,
  suggestions,
  selected,
  onToggle,
  onAdd,
  onRemove,
  accent,
}: Props) {
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState<Location>('inside');

  const selectedNames = new Set(selected.map((s) => s.name.toLowerCase()));

  const submit = () => {
    const name = newName.trim();
    if (!name) return;
    onAdd(name, newLocation);
    setNewName('');
  };

  const accentClasses =
    accent === 'blue'
      ? 'bg-teal-50 text-teal-900 border-teal-200 hover:border-teal-400'
      : 'bg-amber-50 text-amber-900 border-amber-200 hover:border-amber-400';

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">{title}</h2>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {selected.length} geselecteerd
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((sugg) => {
          const isSelected = selectedNames.has(sugg.name.toLowerCase());
          return (
            <button
              key={sugg.name}
              type="button"
              onClick={() => onToggle(sugg)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all duration-150 active:scale-95 ${
                isSelected
                  ? 'bg-emerald-500 text-white border-emerald-500 shadow-sm hover:bg-emerald-600'
                  : accentClasses
              }`}
              title={isSelected ? 'Deselecteren' : 'Selecteren'}
            >
              {isSelected ? (
                <Check className="h-4 w-4" strokeWidth={3} />
              ) : sugg.location === 'inside' ? (
                <Home className="h-3.5 w-3.5 opacity-60" />
              ) : (
                <TreePine className="h-3.5 w-3.5 opacity-60" />
              )}
              {sugg.name}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="mt-4 flex flex-wrap items-center gap-2"
      >
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder={`Eigen ${title.toLowerCase()} toevoegen...`}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
        />
        <select
          value={newLocation}
          onChange={(e) => setNewLocation(e.target.value as Location)}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-700 outline-none focus:border-teal-500"
          title="Binnen of buiten"
        >
          <option value="inside">Binnen</option>
          <option value="outside">Buiten</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-700 active:scale-95"
        >
          <Plus className="h-4 w-4" /> Toevoegen
        </button>
      </form>

      {selected.length > 0 && (
        <ul className="mt-5 divide-y divide-slate-100 rounded-xl border border-slate-200">
          {selected.map((item) => (
            <li key={item.id} className="flex items-center gap-3 px-4 py-2.5">
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white ${
                  item.location === 'inside' ? 'bg-teal-500' : 'bg-amber-500'
                }`}
                title={locationLabel[item.location]}
              >
                {item.location === 'inside' ? (
                  <Home className="h-3.5 w-3.5" />
                ) : (
                  <TreePine className="h-3.5 w-3.5" />
                )}
              </span>
              <span className="flex-1 truncate text-sm font-medium text-slate-800">{item.name}</span>
              <span className="hidden text-xs text-slate-400 sm:block">
                {locationLabel[item.location]}
              </span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                title="Verwijderen"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function SelectedRoomBanner({
  room,
  onClear,
}: {
  room: { name: string } | null;
  onClear: () => void;
}) {
  if (!room) return null;
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-500 px-5 py-3.5 text-white shadow-md">
      <p className="text-sm font-semibold">
        Geselecteerde ruimte: <span className="font-bold">{room.name}</span>
      </p>
      <button
        type="button"
        onClick={onClear}
        className="rounded-full p-1.5 transition hover:bg-white/20"
        title="Selectie opheffen"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
