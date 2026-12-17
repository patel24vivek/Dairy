import React, { useState, useEffect } from 'react';
import { api } from '../api/client.js';
import { 
  Search, 
  Plus, 
  ChevronDown, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  Heart, 
  Calendar, 
  X, 
  Award, 
  ShieldCheck, 
  TrendingUp, 
  Eye, 
  Edit3,
  Dna,
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export default function HerdMasterView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBreed, setSelectedBreed] = useState('All Breeds');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedAnimalId, setSelectedAnimalId] = useState(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [editingAnimalId, setEditingAnimalId] = useState(null);
  const [showHealthModal, setShowHealthModal] = useState(false);
  const [healthNoteInput, setHealthNoteInput] = useState('');
  const [healthStatusInput, setHealthStatusInput] = useState('Milking');
  const [apiError, setApiError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const emptyAnimalForm = {
    tag: '',
    name: '',
    breed: 'Murrah',
    status: 'Milking',
    parity: '1',
    purchaseCost: '110000',
    stall: 'Bay A-07',
    sire: '',
    lastCalving: '',
    yieldDaily: '0',
    fat: '7.5',
    snf: '9.0',
    healthNotes: ''
  };
  const [animalForm, setAnimalForm] = useState(emptyAnimalForm);

  const [animals, setAnimals] = useState([]);

  useEffect(() => {
    api.getAnimals().then((data) => {
      if (Array.isArray(data)) {
        setAnimals(data);
        if (data.length > 0) setSelectedAnimalId(data[0].id);
      }
    }).catch((err) => {
      setApiError(err.message || 'Failed to load animals from server');
    });
  }, []);

  const resolveStatusType = (status) => {
    if (status === 'Under Treatment') return 'alert';
    if (status === 'Dry' || status === 'Pregnant & Dry') return 'info';
    return 'success';
  };

  const openRegisterModal = () => {
    setEditingAnimalId(null);
    setAnimalForm(emptyAnimalForm);
    setApiError('');
    setShowRegisterModal(true);
  };

  const openEditAnimalModal = (animal) => {
    setEditingAnimalId(animal.id);
    setAnimalForm({
      tag: animal.tag || '',
      name: animal.name || '',
      breed: animal.breed || 'Murrah',
      status: animal.status || 'Milking',
      parity: String(animal.parity ?? 1),
      purchaseCost: String(animal.purchaseCost ?? 0),
      stall: animal.stall || 'Bay A-01',
      sire: animal.sire || '',
      lastCalving: animal.lastCalving || '',
      yieldDaily: String(animal.yieldDaily ?? 0),
      fat: String(animal.fat ?? 0),
      snf: String(animal.snf ?? 0),
      healthNotes: animal.healthNotes || ''
    });
    setApiError('');
    setShowRegisterModal(true);
  };

  const handleSaveAnimal = async (e) => {
    e.preventDefault();
    if (!animalForm.tag.trim()) return;
    setIsSaving(true);
    setApiError('');

    const yieldVal = parseFloat(animalForm.yieldDaily) || 0;
    const payload = {
      tag: animalForm.tag.trim(),
      name: animalForm.name.trim() || animalForm.tag.trim(),
      breed: animalForm.breed,
      status: animalForm.status,
      statusType: resolveStatusType(animalForm.status),
      parity: parseInt(animalForm.parity, 10) || 1,
      purchaseCost: parseFloat(animalForm.purchaseCost) || 0,
      stall: animalForm.stall.trim() || 'Bay A-01',
      sire: animalForm.sire.trim(),
      lastCalving: animalForm.lastCalving,
      yieldDaily: yieldVal,
      yieldAm: parseFloat((yieldVal * 0.55).toFixed(1)),
      yieldPm: parseFloat((yieldVal * 0.45).toFixed(1)),
      fat: parseFloat(animalForm.fat) || 0,
      snf: parseFloat(animalForm.snf) || 0,
      healthNotes: animalForm.healthNotes.trim() || 'Healthy herd profile registered.'
    };

    try {
      if (editingAnimalId !== null) {
        const updated = await api.updateAnimal(editingAnimalId, payload);
        setAnimals((prev) => prev.map((a) => (a.id === editingAnimalId ? updated : a)));
      } else {
        const created = await api.createAnimal(payload);
        setAnimals((prev) => [...prev, created]);
        setSelectedAnimalId(created.id);
      }
      setShowRegisterModal(false);
    } catch (err) {
      setApiError(err.message || 'Failed to save buffalo record');
    } finally {
      setIsSaving(false);
    }
  };

  const openHealthModal = (animal) => {
    setHealthNoteInput(animal.healthNotes || '');
    setHealthStatusInput(animal.status || 'Milking');
    setApiError('');
    setShowHealthModal(true);
  };

  const handleSaveHealthEvent = async (e) => {
    e.preventDefault();
    if (!selectedAnimal) return;
    setIsSaving(true);
    setApiError('');
    try {
      const updated = await api.updateAnimal(selectedAnimal.id, {
        status: healthStatusInput,
        statusType: resolveStatusType(healthStatusInput),
        healthNotes: healthNoteInput.trim()
      });
      setAnimals((prev) => prev.map((a) => (a.id === selectedAnimal.id ? updated : a)));
      setShowHealthModal(false);
    } catch (err) {
      setApiError(err.message || 'Failed to update health record');
    } finally {
      setIsSaving(false);
    }
  };

  // Status Filter Counts
  const statusCounts = {
    All: animals.length,
    Milking: animals.filter(a => a.status === 'Milking').length,
    Dry: animals.filter(a => a.status === 'Dry').length,
    'Pregnant & Dry': animals.filter(a => a.status === 'Pregnant & Dry').length,
    'Under Treatment': animals.filter(a => a.status === 'Under Treatment').length,
  };

  // Filter Logic
  const filteredAnimals = animals.filter(animal => {
    const matchesSearch = 
      animal.tag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      animal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      animal.stall.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesBreed = selectedBreed === 'All Breeds' || animal.breed === selectedBreed;
    
    const matchesStatus = 
      selectedStatus === 'All' || 
      animal.status.toLowerCase().includes(selectedStatus.toLowerCase());

    return matchesSearch && matchesBreed && matchesStatus;
  });

  const selectedAnimal = animals.find(a => a.id === selectedAnimalId) || animals[0];

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      {apiError && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold px-4 py-2.5 rounded-2xl flex items-center justify-between">
          <span>⚠️ {apiError}</span>
          <button onClick={() => setApiError('')} className="text-rose-500 hover:text-rose-800"><X className="w-4 h-4" /></button>
        </div>
      )}
      
      {/* ========================================================================= */}
      {/* TOP HEADER CONTROLS */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200/70">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Buffalo Management</span>
            <span className="bg-[#181A1E] text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full">
              {animals.length} Animals
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Per-head biometric identification, parity, Days in Milk (DIM), lactation curve & pedigree records</p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto flex-wrap">
          {/* Breed Dropdown */}
          <div className="relative">
            <select
              value={selectedBreed}
              onChange={(e) => setSelectedBreed(e.target.value)}
              className="appearance-none bg-white pl-3.5 pr-8 py-2 rounded-full text-xs font-semibold text-slate-700 border border-slate-200 shadow-sm focus:outline-none cursor-pointer"
            >
              <option>All Breeds</option>
              <option>Murrah</option>
              <option>Mehsani</option>
              <option>Banni</option>
              <option>Jaffarabadi</option>
              <option>Surti</option>
              <option>Nili-Ravi</option>
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Search Input */}
          <div className="relative flex-1 sm:flex-initial min-w-[160px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Tag, Name, Stall..."
              className="bg-white pl-8 pr-4 py-2 rounded-full text-xs text-slate-800 placeholder-slate-400 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900/10 w-full sm:w-56 shadow-sm"
            />
          </div>

          {/* Register Buffalo Button */}
          <button
            onClick={openRegisterModal}
            className="bg-[#FF5722] hover:bg-[#E65100] text-white text-xs font-bold px-4 py-2 rounded-full shadow-sm flex items-center gap-1.5 transition-colors w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" /> Register Buffalo
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* STATUS FILTER PILLS */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: 'All', label: 'All Herd', count: animals.length },
          { id: 'Milking', label: 'In Milk', count: statusCounts.Milking },
          { id: 'Dry', label: 'Dry Period', count: statusCounts.Dry },
          { id: 'Pregnant & Dry', label: 'Pregnant & Dry', count: statusCounts['Pregnant & Dry'] },
          { id: 'Under Treatment', label: 'Under Treatment', count: statusCounts['Under Treatment'] },
        ].map((pill) => {
          const isActive = selectedStatus === pill.id;
          return (
            <button
              key={pill.id}
              onClick={() => setSelectedStatus(pill.id)}
              className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isActive
                  ? 'bg-[#181A1E] text-white shadow-sm'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <span>{pill.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
              }`}>
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* MAIN 2-COLUMN LAYOUT: ROSTER TABLE (LEFT) + ANIMAL DOSSIER (RIGHT) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* LEFT COLUMN: ANIMAL ROSTER TABLE (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-[24px] p-5 shadow-sm border border-slate-200/70">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">Herd Roster ({filteredAnimals.length})</h3>
            <span className="text-[11px] text-slate-400">Click any row to inspect dossier</span>
          </div>

          {/* Mobile Animal Cards (< md) */}
          <div className="md:hidden mt-3 space-y-2.5">
            {filteredAnimals.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No animals match your filter.</div>
            ) : (
              filteredAnimals.map((animal) => {
                const isSelected = animal.id === selectedAnimalId;
                return (
                  <div
                    key={animal.id}
                    onClick={() => {
                      setSelectedAnimalId(animal.id);
                      const el = document.querySelector('#animal-dossier');
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected ? 'bg-orange-50/50 border-orange-300 shadow-xs' : 'bg-slate-50/60 border-slate-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                          animal.statusType === 'alert' ? 'bg-amber-100 text-amber-900' : isSelected ? 'bg-[#FF5722] text-white' : 'bg-white text-slate-800 border border-slate-200'
                        }`}>
                          #{animal.id}
                        </div>
                        <div className="min-w-0">
                          <span className="font-extrabold text-slate-900 text-xs block truncate">{animal.tag} • {animal.name}</span>
                          <span className="text-[11px] text-slate-500">{animal.breed} • Lact. {animal.parity} • {animal.stall}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        animal.statusType === 'alert'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : animal.statusType === 'info'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}>
                        {animal.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2.5 pt-2 border-t border-slate-200/70 text-[11px]">
                      <div>
                        <span className="text-[10px] text-slate-400 block">Yield</span>
                        <span className="font-extrabold text-slate-900">{animal.yieldDaily > 0 ? `${animal.yieldDaily} L` : '--'}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block">Fat / SNF</span>
                        <span className="font-bold text-slate-700">{animal.fat > 0 ? `${animal.fat}% / ${animal.snf}%` : '--'}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block">DIM</span>
                        <span className="font-bold text-slate-800">{animal.dim > 0 ? `${animal.dim}d` : 'Dry'}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto mt-3">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-[10px] uppercase font-bold text-slate-400 border-b border-slate-100 pb-2">
                  <th className="py-2.5 font-bold">Tag & Name</th>
                  <th className="py-2.5 font-bold">Breed</th>
                  <th className="py-2.5 font-bold">Parity</th>
                  <th className="py-2.5 font-bold">DIM</th>
                  <th className="py-2.5 font-bold">Yield (L)</th>
                  <th className="py-2.5 font-bold">Fat / SNF</th>
                  <th className="py-2.5 font-bold">Stall</th>
                  <th className="py-2.5 font-bold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAnimals.map((animal) => {
                  const isSelected = animal.id === selectedAnimalId;

                  return (
                    <tr 
                      key={animal.id}
                      onClick={() => setSelectedAnimalId(animal.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-slate-100/90 font-medium' 
                          : 'hover:bg-slate-50/70'
                      }`}
                    >
                      {/* Tag & Name */}
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-xl font-bold text-xs flex items-center justify-center ${
                            animal.statusType === 'alert'
                              ? 'bg-amber-100 text-amber-900'
                              : isSelected
                                ? 'bg-[#FF5722] text-white shadow-sm'
                                : 'bg-slate-100 text-slate-800'
                          }`}>
                            #{animal.id}
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{animal.tag}</span>
                            <span className="text-[10px] text-slate-400">{animal.name}</span>
                          </div>
                        </div>
                      </td>

                      {/* Breed */}
                      <td className="py-3 text-slate-700 font-medium">
                        {animal.breed}
                      </td>

                      {/* Parity */}
                      <td className="py-3 text-slate-600">
                        Lactation {animal.parity}
                      </td>

                      {/* Days In Milk (DIM) */}
                      <td className="py-3">
                        {animal.dim > 0 ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-900">{animal.dim}d</span>
                            <div className="w-10 bg-slate-200 h-1.5 rounded-full overflow-hidden hidden sm:block">
                              <div 
                                className="bg-[#FF5722] h-full rounded-full" 
                                style={{ width: `${Math.min(100, (animal.dim / 305) * 100)}%` }}
                              />
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Dry</span>
                        )}
                      </td>

                      {/* Daily Yield */}
                      <td className="py-3 font-extrabold text-slate-900">
                        {animal.yieldDaily > 0 ? (
                          <span>{animal.yieldDaily} L</span>
                        ) : (
                          <span className="text-slate-400 font-normal">--</span>
                        )}
                      </td>

                      {/* Quality */}
                      <td className="py-3 text-slate-600">
                        {animal.fat > 0 ? (
                          <span>{animal.fat}% / {animal.snf}%</span>
                        ) : (
                          <span className="text-slate-400">--</span>
                        )}
                      </td>

                      {/* Stall */}
                      <td className="py-3 text-slate-500 font-mono text-[11px]">
                        {animal.stall}
                      </td>

                      {/* Status */}
                      <td className="py-3 text-right">
                        {animal.statusType === 'alert' ? (
                          <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300">
                            {animal.status}
                          </span>
                        ) : animal.statusType === 'info' ? (
                          <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200">
                            {animal.status}
                          </span>
                        ) : (
                          <span className="bg-emerald-50 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                            {animal.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT COLUMN: SELECTED BUFFALO DOSSIER DEEP-DIVE (4 Cols) */}
        <div id="animal-dossier" className="lg:col-span-4 bg-white rounded-[24px] p-5 shadow-sm border border-slate-200/70 space-y-4">
          {!selectedAnimal ? (
            <div className="py-12 text-center text-slate-400 text-xs space-y-2">
              <p className="font-bold text-slate-600 text-sm">No Animals Registered</p>
              <p>Click &ldquo;Register Animal&rdquo; to add your first buffalo or cow.</p>
            </div>
          ) : (
            <>
          {/* Header Profile Badge */}
          <div className="flex items-start justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#E65100] to-[#FF5722] text-white font-extrabold text-base flex items-center justify-center shadow-md shadow-orange-500/20">
                #{selectedAnimal.id}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-extrabold text-base text-slate-900">{selectedAnimal.tag}</h3>
                  <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.2 rounded-full">
                    {selectedAnimal.breed}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">Alias: "{selectedAnimal.name}" • Parity {selectedAnimal.parity}</p>
              </div>
            </div>

            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
              selectedAnimal.statusType === 'alert'
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : selectedAnimal.statusType === 'info'
                  ? 'bg-blue-100 text-blue-900'
                  : 'bg-emerald-100 text-emerald-900'
            }`}>
              {selectedAnimal.status}
            </span>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
              <span className="text-[10px] text-slate-400 font-semibold block">Days in Milk (DIM)</span>
              <span className="text-base font-extrabold text-slate-900">{selectedAnimal.dim} Days</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
              <span className="text-[10px] text-slate-400 font-semibold block">Today's Yield</span>
              <span className="text-base font-extrabold text-slate-900">
                {selectedAnimal.yieldDaily > 0 ? `${selectedAnimal.yieldDaily} L` : 'Dry'}
              </span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
              <span className="text-[10px] text-slate-400 font-semibold block">Purchase Cost</span>
              <span className="text-base font-extrabold text-slate-900">₹{(selectedAnimal.purchaseCost / 1000).toFixed(0)}k</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/60">
              <span className="text-[10px] text-slate-400 font-semibold block">Lifetime Revenue</span>
              <span className="text-base font-extrabold text-emerald-700">₹{(selectedAnimal.lifetimeRevenue / 1000).toFixed(0)}k</span>
            </div>
          </div>

          {/* Lactation Persistence Curve Card */}
          <div className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200/70">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-orange-600" /> Lactation Curve
              </span>
              <span className="text-[10px] font-semibold text-slate-500">Peak: 45–70d</span>
            </div>

            {/* Visual SVG Curve */}
            <div className="relative h-20 w-full flex items-end">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 200 60" preserveAspectRatio="none">
                {/* Background Grid Lines */}
                <line x1="0" y1="50" x2="200" y2="50" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="2,2" />
                <line x1="0" y1="20" x2="200" y2="20" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="2,2" />

                {/* Lactation Curve Path */}
                <path 
                  d="M 5,55 Q 40,5 70,12 T 140,30 T 195,50" 
                  fill="none" 
                  stroke="#FF5722" 
                  strokeWidth="2.5" 
                  strokeLinecap="round"
                />

                {/* Shaded Area */}
                <path 
                  d="M 5,55 Q 40,5 70,12 T 140,30 T 195,50 L 195,55 L 5,55 Z" 
                  fill="rgba(255, 87, 34, 0.08)" 
                />

                {/* Current DIM Marker */}
                <circle cx="50" cy="10" r="4" fill="#181A1E" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
            </div>

            <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
              <span>Day 1 (Calved)</span>
              <span className="text-slate-900 font-bold">Current: Day {selectedAnimal.dim}</span>
              <span>Day 305 (Dry-off)</span>
            </div>
          </div>

          {/* Lineage & Pedigree */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60 text-xs space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
              <Dna className="w-3.5 h-3.5 text-sky-600" /> Lineage & Pedigree
            </span>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-slate-400 block text-[10px]">Sire (Bull ID)</span>
                <span className="font-bold text-slate-800">{selectedAnimal.sire}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Dam (Mother)</span>
                <span className="font-bold text-slate-800">{selectedAnimal.dam}</span>
              </div>
            </div>
          </div>

          {/* Health & Teat Condition */}
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/60 text-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Veterinary & Health Notes
            </span>
            <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
              {selectedAnimal.healthNotes}
            </p>
          </div>

          {/* Action Footer */}
          <div className="pt-2 flex gap-2">
            <button
              onClick={() => openEditAnimalModal(selectedAnimal)}
              className="flex-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-xs py-2 rounded-xl transition-colors shadow-sm"
            >
              Edit Profile
            </button>
            <button
              onClick={() => openHealthModal(selectedAnimal)}
              className="flex-1 bg-[#181A1E] hover:bg-slate-800 text-white font-semibold text-xs py-2 rounded-xl transition-colors shadow-sm"
            >
              Log Health Event
            </button>
          </div>
            </>
          )}

        </div>

      </div>

      {/* ========================================================================= */}
      {/* MODAL: REGISTER / EDIT BUFFALO */}
      {/* ========================================================================= */}
      {showRegisterModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto">
            <button 
              onClick={() => setShowRegisterModal(false)}
              className="absolute right-5 top-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="p-2.5 bg-orange-50 text-[#FF5722] rounded-2xl">
                <Plus className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingAnimalId !== null ? 'Edit Buffalo Profile' : 'Register New Buffalo'}
                </h3>
                <p className="text-xs text-slate-500">Animal Master Profile (Saved to Database)</p>
              </div>
            </div>

            <form onSubmit={handleSaveAnimal} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Tag Number (RFID/Ear) *</label>
                  <input
                    type="text"
                    placeholder="#MUR-120"
                    required
                    value={animalForm.tag}
                    onChange={(e) => setAnimalForm({ ...animalForm, tag: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Nickname / Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Kaveri"
                    required
                    value={animalForm.name}
                    onChange={(e) => setAnimalForm({ ...animalForm, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Breed Classification</label>
                  <select
                    value={animalForm.breed}
                    onChange={(e) => setAnimalForm({ ...animalForm, breed: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-slate-800 font-medium"
                  >
                    <option value="Murrah">Murrah</option>
                    <option value="Mehsani">Mehsani</option>
                    <option value="Banni">Banni</option>
                    <option value="Jaffarabadi">Jaffarabadi</option>
                    <option value="Surti">Surti</option>
                    <option value="Nili-Ravi">Nili-Ravi</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Current Status</label>
                  <select
                    value={animalForm.status}
                    onChange={(e) => setAnimalForm({ ...animalForm, status: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 bg-white text-slate-800 font-medium"
                  >
                    <option value="Milking">Milking</option>
                    <option value="Dry">Dry</option>
                    <option value="Pregnant & Dry">Pregnant & Dry</option>
                    <option value="Under Treatment">Under Treatment</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Parity (Calvings)</label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={animalForm.parity}
                    onChange={(e) => setAnimalForm({ ...animalForm, parity: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Purchase Cost (₹)</label>
                  <input
                    type="number"
                    value={animalForm.purchaseCost}
                    onChange={(e) => setAnimalForm({ ...animalForm, purchaseCost: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Stall / Bay #</label>
                  <input
                    type="text"
                    value={animalForm.stall}
                    onChange={(e) => setAnimalForm({ ...animalForm, stall: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Daily Yield (L)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={animalForm.yieldDaily}
                    onChange={(e) => setAnimalForm({ ...animalForm, yieldDaily: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Fat %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={animalForm.fat}
                    onChange={(e) => setAnimalForm({ ...animalForm, fat: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">SNF %</label>
                  <input
                    type="number"
                    step="0.1"
                    value={animalForm.snf}
                    onChange={(e) => setAnimalForm({ ...animalForm, snf: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Sire (Father ID)</label>
                  <input
                    type="text"
                    placeholder="e.g. Buland-A1"
                    value={animalForm.sire}
                    onChange={(e) => setAnimalForm({ ...animalForm, sire: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-900"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Last Calving Date</label>
                  <input
                    type="text"
                    placeholder="e.g. 26 Aug 2026"
                    value={animalForm.lastCalving}
                    onChange={(e) => setAnimalForm({ ...animalForm, lastCalving: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full bg-[#181A1E] hover:bg-slate-800 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-colors shadow-sm"
                >
                  {isSaving ? 'Saving...' : (editingAnimalId !== null ? 'Save Profile Changes' : 'Register Animal to Master Herd')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: LOG HEALTH EVENT */}
      {/* ========================================================================= */}
      {showHealthModal && selectedAnimal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 relative">
            <button
              onClick={() => setShowHealthModal(false)}
              className="absolute right-4 top-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-slate-900 mb-1">Log Health Event — {selectedAnimal.tag}</h3>
            <p className="text-xs text-slate-500 mb-4">{selectedAnimal.name} ({selectedAnimal.breed})</p>

            <form onSubmit={handleSaveHealthEvent} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Animal Status</label>
                <select
                  value={healthStatusInput}
                  onChange={(e) => setHealthStatusInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 bg-white font-medium"
                >
                  <option value="Milking">Milking</option>
                  <option value="Dry">Dry</option>
                  <option value="Pregnant & Dry">Pregnant & Dry</option>
                  <option value="Under Treatment">Under Treatment</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Veterinary &amp; Treatment Notes</label>
                <textarea
                  rows="3"
                  value={healthNoteInput}
                  onChange={(e) => setHealthNoteInput(e.target.value)}
                  placeholder="Enter vaccination, mastitis strip test, or treatment details..."
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-slate-800"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full bg-[#181A1E] hover:bg-slate-800 disabled:opacity-60 text-white font-bold py-2.5 rounded-xl"
              >
                {isSaving ? 'Saving...' : 'Save Health Record'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

