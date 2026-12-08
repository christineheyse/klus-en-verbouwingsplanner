import { Check, Ruler, Package, ShoppingCart, Trash2 } from 'lucide-react';
import type { Task } from '../types';
import { computeQty, formatQty, floorArea, wallArea, roomPerimeter } from '../lib/calc';

interface Props {
  tasks: Task[];
  activeTaskId: string | null;
  onSelectTask: (id: string) => void;
  onDimChange: (taskId: string, field: 'length' | 'width' | 'height', value: string) => void;
  onTogglePurchased: (taskId: string, materialId: string) => void;
  onRemoveMaterial: (taskId: string, materialId: string) => void;
}

export default function MaterialsPanel({
  tasks,
  activeTaskId,
  onSelectTask,
  onDimChange,
  onTogglePurchased,
  onRemoveMaterial,
}: Props) {
  const activeTask = tasks.find((t) => t.id === activeTaskId) ?? null;
  const hasDims =
    activeTask !== null &&
    ((activeTask.length !== '' && activeTask.length > 0) ||
      (activeTask.width !== '' && activeTask.width > 0) ||
      (activeTask.height !== '' && activeTask.height > 0));

  if (tasks.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <Package className="mx-auto h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">
          Voeg eerst klussen toe op het tabblad Klussen, dan verschijnen hier de materialen en de
          berekening.
        </p>
      </div>
    );
  }

  if (!activeTask) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
        <Package className="mx-auto h-10 w-10 text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">
          Kies hieronder een klus om de materialen en de berekening te zien.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-800">
          <Package className="h-5 w-5 text-emerald-600" /> Materialenlijst
        </h2>
        <div className="mb-4 flex flex-wrap gap-2">
          {tasks.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTask(t.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                t.id === activeTaskId
                  ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300'
              }`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
          {activeTask.materials.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-4 py-3">
              <button
                type="button"
                onClick={() => onTogglePurchased(activeTask.id, m.id)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition ${
                  m.purchased
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : 'border-slate-300 bg-white hover:border-emerald-400'
                }`}
                title={m.purchased ? 'Gekocht' : 'Markeer als gekocht'}
              >
                {m.purchased && <Check className="h-3 w-3" strokeWidth={3} />}
              </button>
              <span
                className={`flex-1 text-sm ${
                  m.purchased ? 'text-slate-400 line-through' : 'font-medium text-slate-800'
                }`}
              >
                {m.name}
              </span>
              <button
                type="button"
                onClick={() => onRemoveMaterial(activeTask.id, m.id)}
                className="rounded-md p-1 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                title="Materiaal verwijderen"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
          {activeTask.materials.length === 0 && (
            <li className="px-4 py-4 text-sm text-slate-400">
              Geen materialen voor deze klus. Voeg ze toe via het tabblad Klussen.
            </li>
          )}
        </ul>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-slate-800">
          <Ruler className="h-5 w-5 text-teal-600" /> Afmetingen & berekening
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Vul de afmetingen in, de benodigde hoeveelheden worden automatisch berekend.
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(
            [
              { field: 'length' as const, label: 'Lengte (m)' },
              { field: 'width' as const, label: 'Breedte (m)' },
              { field: 'height' as const, label: 'Hoogte (m)' },
            ]
          ).map(({ field, label }) => (
            <label key={field} className="block">
              <span className="mb-1 block text-xs font-semibold text-slate-600">{label}</span>
              <input
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={activeTask[field]}
                onChange={(e) =>
                  onDimChange(activeTask.id, field, e.target.value === '' ? '' : e.target.value)
                }
                placeholder="0,00"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100"
              />
            </label>
          ))}
        </div>

        {hasDims && (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-teal-50 p-3 ring-1 ring-teal-100">
              <p className="text-xs font-semibold text-teal-700">Vloeroppervlak</p>
              <p className="text-xl font-bold text-teal-900">{floorArea({
                length: Number(activeTask.length) || 0,
                width: Number(activeTask.width) || 0,
                height: Number(activeTask.height) || 0,
              }).toLocaleString('nl-NL', { maximumFractionDigits: 2 })} m²</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 ring-1 ring-amber-100">
              <p className="text-xs font-semibold text-amber-700">Muuroppervlak</p>
              <p className="text-xl font-bold text-amber-900">{wallArea({
                length: Number(activeTask.length) || 0,
                width: Number(activeTask.width) || 0,
                height: Number(activeTask.height) || 0,
              }).toLocaleString('nl-NL', { maximumFractionDigits: 2 })} m²</p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 ring-1 ring-emerald-100">
              <p className="text-xs font-semibold text-emerald-700">Omtrek</p>
              <p className="text-xl font-bold text-emerald-900">{roomPerimeter({
                length: Number(activeTask.length) || 0,
                width: Number(activeTask.width) || 0,
                height: Number(activeTask.height) || 0,
              }).toLocaleString('nl-NL', { maximumFractionDigits: 2 })} m</p>
            </div>
          </div>
        )}

        {hasDims && activeTask.materials.length > 0 && (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Materiaal</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Benodigd</th>
                  <th className="px-4 py-2.5 pl-0 font-semibold"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeTask.materials.map((m) => {
                  const qty = computeQty(m, {
                    length: Number(activeTask.length) || 0,
                    width: Number(activeTask.width) || 0,
                    height: Number(activeTask.height) || 0,
                  });
                  return (
                    <tr key={m.id} className="bg-white">
                      <td className={`px-4 py-2.5 ${m.purchased ? 'text-slate-400 line-through' : 'font-medium text-slate-800'}`}>
                        <ShoppingCart className="mr-1.5 inline h-3.5 w-3.5 text-slate-300" />
                        {m.name}
                      </td>
                      <td className="px-4 py-2.5 text-right font-bold text-slate-900">
                        {formatQty(qty, m.unit)} {m.unit}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-slate-400">
                        {m.perM2 !== null ? `${m.perM2} per m²${m.useWall ? ' (muur)' : ''}` : 'vast aantal'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
