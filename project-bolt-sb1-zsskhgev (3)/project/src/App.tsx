import { useMemo, useState } from 'react';
import { Hammer, Home, ListChecks, Package, HardHat, ArrowLeft, Plus, Printer, LayoutGrid } from 'lucide-react';
import type { Room, Task, Material, Location } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { uid } from './lib/utils';
import { findTemplate, ROOM_SUGGESTIONS, TASK_SUGGESTIONS } from './data/suggestions';
import { exportRoomPdf } from './lib/exportPdf';
import SuggestionList, { SelectedRoomBanner } from './components/SuggestionList';
import TaskChecklist from './components/TaskChecklist';
import MaterialsPanel from './components/MaterialsPanel';

type Tab = 'ruimtes' | 'klussen' | 'materialen';

const TABS: { id: Tab; label: string; icon: typeof Home }[] = [
  { id: 'ruimtes', label: 'Ruimtes', icon: Home },
  { id: 'klussen', label: 'Klussen', icon: ListChecks },
  { id: 'materialen', label: 'Materialen & Berekening', icon: Package },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('ruimtes');
  const [rooms, setRooms] = useLocalStorage<Room[]>('klusplanner-ruimtes', []);
  const [tasks, setTasks] = useLocalStorage<Task[]>('klusplanner-klussen', []);
  const [selectedRoomId, setSelectedRoomId] = useLocalStorage<string | null>(
    'klusplanner-geselecteerd',
    null
  );

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId) ?? null;
  const roomTasks = useMemo(
    () => tasks.filter((t) => t.roomId === selectedRoomId),
    [tasks, selectedRoomId]
  );
  const [storedActiveTaskId, setActiveTaskId] = useLocalStorage<string | null>(
    'klusplanner-actieve-klus',
    null
  );
  const activeTaskId = useMemo(
    () =>
      roomTasks.some((t) => t.id === storedActiveTaskId)
        ? storedActiveTaskId
        : roomTasks[0]?.id ?? null,
    [roomTasks, storedActiveTaskId]
  );

  const toggleRoomSuggestion = (sugg: { name: string; location: Location }) => {
    const existing = rooms.find((r) => r.name.toLowerCase() === sugg.name.toLowerCase());
    if (existing) {
      setRooms(rooms.filter((r) => r.id !== existing.id));
      if (selectedRoomId === existing.id) setSelectedRoomId(null);
    } else {
      setRooms([...rooms, { id: uid(), name: sugg.name, location: sugg.location, done: false }]);
    }
  };

  const addRoom = (name: string, location: Location) => {
    const room: Room = { id: uid(), name, location, done: false };
    setRooms([...rooms, room]);
  };

  const removeRoom = (id: string) => {
    setRooms(rooms.filter((r) => r.id !== id));
    setTasks(tasks.filter((t) => t.roomId !== id));
    if (selectedRoomId === id) setSelectedRoomId(null);
  };

  const toggleTaskSuggestion = (name: string) => {
    if (!selectedRoomId) return;
    const existing = tasks.find(
      (t) => t.roomId === selectedRoomId && t.name.toLowerCase() === name.toLowerCase()
    );
    if (existing) {
      setTasks(tasks.filter((t) => t.id !== existing.id));
    } else {
      const tpl = findTemplate(name);
      const task: Task = {
        id: uid(),
        roomId: selectedRoomId,
        name,
        done: false,
        length: '',
        width: '',
        height: '',
        materials: tpl
          ? tpl.materials.map((m) => ({
              id: uid(),
              name: m.name,
              unit: m.unit,
              perM2: m.perM2 ?? null,
              fixedQty: m.fixedQty ?? 0,
              useWall: m.useWall ?? false,
              purchased: false,
            }))
          : [],
      };
      setTasks([...tasks, task]);
    }
  };

  const addTask = (name: string) => {
    if (!selectedRoomId) return;
    const task: Task = {
      id: uid(),
      roomId: selectedRoomId,
      name,
      done: false,
      length: '',
      width: '',
      height: '',
      materials: [],
    };
    setTasks([...tasks, task]);
  };

  const removeTask = (id: string) => setTasks(tasks.filter((t) => t.id !== id));

  const toggleTaskDone = (id: string) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const addMaterialToTask = (
    taskId: string,
    m: { name: string; unit: string; perM2: number | null; fixedQty: number; useWall: boolean }
  ) => {
    const mat: Material = { id: uid(), purchased: false, ...m };
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, materials: [...t.materials, mat] } : t)));
  };

  const removeMaterialFromTask = (taskId: string, materialId: string) =>
    setTasks(
      tasks.map((t) =>
        t.id === taskId ? { ...t, materials: t.materials.filter((m) => m.id !== materialId) } : t
      )
    );

  const togglePurchased = (taskId: string, materialId: string) =>
    setTasks(
      tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              materials: t.materials.map((m) =>
                m.id === materialId ? { ...m, purchased: !m.purchased } : m
              ),
            }
          : t
      )
    );

  const setDim = (taskId: string, field: 'length' | 'width' | 'height', value: string) => {
    const numValue = value === '' ? '' : Math.max(0, Number(value));
    const safeValue: number | '' = value !== '' && !Number.isFinite(numValue) ? '' : numValue;
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, [field]: safeValue } : t)));
  };

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.done).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50/80 via-white/60 to-amber-50/80 bg-[radial-gradient(circle_at_1px_1px,rgba(13,148,136,0.12)_1px,transparent_0)] bg-[length:24px_24px]">
      <header className="bg-slate-900 text-white shadow-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 text-slate-900 shadow-lg shadow-teal-500/30">
            <Hammer className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-bold sm:text-2xl">
              De Digitale Klus- en Verbouwingsplanner
            </h1>
            <p className="text-sm text-teal-300">
              Plan je klussen, bereken je materialen, check je voortgang.
            </p>
          </div>
          <a
            href="/start.html"
            title="Naar de startpagina"
            className="hidden items-center gap-1.5 rounded-xl border border-teal-400/40 bg-teal-400/10 px-3 py-2 text-xs font-semibold text-teal-200 transition hover:bg-teal-400/20 sm:inline-flex"
          >
            <LayoutGrid className="h-4 w-4" /> Startpagina
          </a>
          <HardHat className="hidden h-8 w-8 text-teal-500/40 lg:block" />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-100">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Ruimtes</p>
            <p className="text-2xl font-bold text-teal-700">{rooms.length}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-100">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Klussen</p>
            <p className="text-2xl font-bold text-cyan-700">{totalTasks}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-teal-100 sm:col-span-1 col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Afgevinkt</p>
            <p className="text-2xl font-bold text-amber-500">
              {doneTasks}
              <span className="text-sm font-medium text-slate-400"> / {totalTasks}</span>
            </p>
          </div>
        </div>

        <nav className="mb-5 flex gap-1.5 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-semibold transition sm:text-sm ${
                tab === id
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'text-slate-600 hover:bg-teal-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </nav>

        {tab === 'ruimtes' && (
          <div className="space-y-4">
            <SuggestionList
              title="Ruimtes"
              accent="blue"
              suggestions={ROOM_SUGGESTIONS.filter(
                (s) => !rooms.some((r) => r.name.toLowerCase() === s.name.toLowerCase())
              )}
              selected={rooms}
              onToggle={toggleRoomSuggestion}
              onAdd={addRoom}
              onRemove={removeRoom}
            />
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <h2 className="mb-3 text-lg font-semibold text-slate-800">Kies een ruimte</h2>
              <p className="mb-4 text-xs text-slate-500">
                Selecteer de ruimte waarvoor je klussen en materialen wilt plannen.
              </p>
              <div className="flex flex-wrap gap-2">
                {rooms.map((room) => (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoomId(selectedRoomId === room.id ? null : room.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition active:scale-95 ${
                      selectedRoomId === room.id
                        ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300'
                    }`}
                  >
                    <Home className="h-3.5 w-3.5 opacity-70" />
                    {room.name}
                  </button>
                ))}
                {rooms.length === 0 && (
                  <p className="text-sm text-slate-400">
                    Vink eerst hierboven een of meer ruimtes aan.
                  </p>
                )}
              </div>
            </div>
            {selectedRoom && (
              <SelectedRoomBanner room={selectedRoom} onClear={() => setSelectedRoomId(null)} />
            )}
          </div>
        )}

        {tab === 'klussen' && (
          <div className="space-y-4">
            <SelectedRoomBanner room={selectedRoom} onClear={() => setSelectedRoomId(null)} />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab('ruimtes')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm ring-1 ring-teal-100 transition hover:bg-teal-50 active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" /> Ruimte toevoegen of kiezen
              </button>
              {selectedRoom && (
                <button
                  type="button"
                  onClick={() => setTab('materialen')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-cyan-700 shadow-sm ring-1 ring-teal-100 transition hover:bg-cyan-50 active:scale-95"
                >
                  <Package className="h-4 w-4" /> Naar materialen
                </button>
              )}
            </div>
            {!selectedRoom ? (
              <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
                <Home className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  Kies eerst een ruimte op het tabblad Ruimtes.
                </p>
              </div>
            ) : (
              <>
                <SuggestionList
                  title="Klussen"
                  accent="amber"
                  suggestions={TASK_SUGGESTIONS.filter(
                    (s) => !roomTasks.some((t) => t.name.toLowerCase() === s.name.toLowerCase())
                  )}
                  selected={roomTasks.map((t) => ({
                    id: t.id,
                    name: t.name,
                    location: selectedRoom?.location ?? 'inside',
                  }))}
                  onToggle={(sugg) => toggleTaskSuggestion(sugg.name)}
                  onAdd={(name) => addTask(name)}
                  onRemove={removeTask}
                />
                <TaskChecklist
                  tasks={roomTasks}
                  onToggle={toggleTaskDone}
                  onAdd={addTask}
                  onRemove={removeTask}
                  onSelectForMaterials={(id) => {
                    setActiveTaskId(id);
                    setTab('materialen');
                  }}
                  activeTaskId={activeTaskId}
                  onAddMaterial={addMaterialToTask}
                />
              </>
            )}
          </div>
        )}

        {tab === 'materialen' && (
          <>
            <SelectedRoomBanner room={selectedRoom} onClear={() => setSelectedRoomId(null)} />
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTab('ruimtes')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm ring-1 ring-teal-100 transition hover:bg-teal-50 active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" /> Terug naar ruimtes
              </button>
              <button
                type="button"
                onClick={() => setTab('klussen')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-amber-600 shadow-sm ring-1 ring-amber-100 transition hover:bg-amber-50 active:scale-95"
              >
                <Plus className="h-4 w-4" /> Klus toevoegen
              </button>
              {selectedRoom && roomTasks.length > 0 && (
                <button
                  type="button"
                  onClick={() => exportRoomPdf(selectedRoom.name, roomTasks)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 active:scale-95"
                >
                  <Printer className="h-4 w-4" /> Exporteer als PDF
                </button>
              )}
            </div>
            <div className="mt-4">
              <MaterialsPanel
                tasks={roomTasks}
                activeTaskId={activeTaskId}
                onSelectTask={setActiveTaskId}
                onDimChange={setDim}
                onTogglePurchased={togglePurchased}
                onRemoveMaterial={removeMaterialFromTask}
              />
            </div>
          </>
        )}
      </main>

      <footer className="pb-8 text-center text-xs text-slate-400">
        Alle gegevens worden lokaal op je apparaat opgeslagen.
      </footer>
    </div>
  );
}
