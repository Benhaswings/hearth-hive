'use client';

import React, { useState, useMemo } from 'react';
import { PROGRAMS } from '@/data/programs';
import { Program } from '@/types/program';
import { saveProgramSubmission } from '@/lib/storage';
import { MapView } from '@/components/MapView';
import {
  Search, MapPin, Filter, Users, DollarSign, Clock, BookOpen,
  CheckCircle, PlusCircle, Star, Heart, ExternalLink, Mail, Phone, Calendar,
  HeartHandshake, Sparkles, Accessibility, Brain, BarChart2
} from 'lucide-react';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedReligion, setSelectedReligion] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedNeuro, setSelectedNeuro] = useState<string>('all');
  const [selectedStyle, setSelectedStyle] = useState<string>('all');
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'explore' | 'map'>('explore');

  // Filter logic
  const filteredPrograms = useMemo(() => {
    return PROGRAMS.filter(p => {
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.neurodiversitySupport.some(n => n.toLowerCase().includes(searchQuery.toLowerCase())) ||
        p.learningStyles.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesType = selectedType === 'all' || p.type === selectedType;
      const matchesReligion = selectedReligion === 'all' || p.religiousAffiliation === selectedReligion;
      const matchesCity = selectedCity === 'all' || p.city === selectedCity;
      const matchesNeuro = selectedNeuro === 'all' || p.neurodiversitySupport.some(n => n.toLowerCase().includes(selectedNeuro.toLowerCase()));
      const matchesStyle = selectedStyle === 'all' || p.learningStyles.some(s => s.toLowerCase().includes(selectedStyle.toLowerCase()));

      return matchesSearch && matchesType && matchesReligion && matchesCity && matchesNeuro && matchesStyle;
    });
  }, [searchQuery, selectedType, selectedReligion, selectedCity, selectedNeuro, selectedStyle]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold text-2xl shadow-md">
              🌿
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                Hearth & Hive <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">Inclusive & Community Homeschooling</span>
              </h1>
              <p className="text-xs text-slate-500">Supporting every child: Neurodiversity, physical accessibility & unique learning styles</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/admin"
              className="hidden sm:inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-sm"
            >
              <BarChart2 className="w-4 h-4" />
              Admin
            </a>
            <a
              href="/find-specialist"
              className="hidden sm:inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-sm"
            >
              <HeartHandshake className="w-4 h-4" />
              Find a Specialist
            </a>
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              List Your Program
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white py-14 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold backdrop-blur-md">
            <Brain className="w-3.5 h-3.5" /> Built for All Learners: ADHD, Autism, Dyslexia, 2E & Sensory Needs
          </div>
          <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Find the Perfect Community & Learning Environment for Your Child
          </h2>
          <p className="text-base sm:text-lg text-emerald-100 max-w-2xl mx-auto font-normal">
            Discover local co-ops, microschools, and specialized pods in Orinda, Lafayette, Walnut Creek, and the East Bay that celebrate cognitive diversity and unique learning styles.
          </p>

          {/* Search Bar */}
          <div className="mt-8 bg-white p-2.5 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-2 max-w-3xl mx-auto border border-emerald-500/20">
            <div className="flex-1 flex items-center px-3.5 gap-2.5 bg-slate-50 rounded-xl border border-slate-200">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by keyword, disability support, learning style, or activity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <div className="sm:w-48">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full h-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-3.5 text-sm font-medium text-slate-700 focus:outline-none"
              >
                <option value="all">All Cities / Areas</option>
                <option value="Orinda">Orinda</option>
                <option value="Lafayette">Lafayette</option>
                <option value="Walnut Creek">Walnut Creek</option>
                <option value="Berkeley">Berkeley</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Specialist CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-gradient-to-r from-purple-600 to-blue-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center backdrop-blur-sm shrink-0">
              <HeartHandshake className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold">Your child needs more specialized support?</h3>
              <p className="text-purple-100 text-sm mt-1 max-w-xl">
                Get matched with verified specialists — autism behavioral analysts, Orton-Gillingham practitioners,
                sensory integration OTs, AAC therapists & more — ranked by fit for your child's needs.
              </p>
            </div>
          </div>
          <a
            href="/find-specialist"
            className="bg-white text-purple-700 font-bold py-3.5 px-8 rounded-xl text-center transition hover:bg-slate-100 shadow-lg flex items-center justify-center gap-2 whitespace-nowrap"
          >
            Find a Specialist →
          </a>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Advanced Filters Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-8 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mr-2 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-emerald-600" /> Program Type:
              </span>
              {[
                { id: 'all', label: 'All Programs' },
                { id: 'co-op', label: 'Co-op' },
                { id: 'microschool', label: 'Microschool' },
                { id: 'learning-pod', label: 'Learning Pod' },
                { id: 'special-ed-pod', label: 'Specialized Pod' },
                { id: 'hybrid', label: 'Hybrid' }
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setSelectedType(type.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                    selectedType === type.id
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <select
                value={selectedReligion}
                onChange={(e) => setSelectedReligion(e.target.value)}
                className="bg-slate-100 border-none rounded-xl px-3 py-2 text-xs text-slate-700 font-semibold focus:outline-none"
              >
                <option value="all">Any Affiliation / Vibe</option>
                <option value="Secular">Secular</option>
                <option value="Christian">Christian</option>
                <option value="Inclusive / Interfaith">Inclusive / Interfaith</option>
              </select>

              <div className="bg-slate-200 p-0.5 rounded-xl flex items-center">
                <button
                  onClick={() => setActiveTab('explore')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${activeTab === 'explore' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'}`}
                >
                  Grid View
                </button>
                <button
                  onClick={() => setActiveTab('map')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${activeTab === 'map' ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'}`}
                >
                  Map View
                </button>
              </div>
            </div>
          </div>

          {/* Inclusion & Learning Style Quick Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1 min-w-[120px]">
                <Brain className="w-3.5 h-3.5 text-purple-600" /> Neurodiversity:
              </span>
              <select
                value={selectedNeuro}
                onChange={(e) => setSelectedNeuro(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600"
              >
                <option value="all">All Neurodiversity Supports</option>
                <option value="Autism-friendly">Autism-friendly</option>
                <option value="ADHD supportive">ADHD supportive</option>
                <option value="Dyslexia">Dyslexia / Reading Support</option>
                <option value="Gifted / 2E">Gifted / 2E</option>
                <option value="Sensory-sensitive">Sensory-sensitive</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1 min-w-[120px]">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Learning Style:
              </span>
              <select
                value={selectedStyle}
                onChange={(e) => setSelectedStyle(e.target.value)}
                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-emerald-600"
              >
                <option value="all">All Learning Styles</option>
                <option value="Kinesthetic">Kinesthetic / Hands-on</option>
                <option value="Visual">Visual</option>
                <option value="Auditory">Auditory</option>
                <option value="Project-based">Project-based</option>
                <option value="Self-paced">Self-paced</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count & Active Filters Indicator */}
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
          <p className="text-sm text-slate-600 font-medium">
            Showing <span className="text-slate-900 font-bold">{filteredPrograms.length}</span> inclusive & community programs matching your criteria
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-purple-700 bg-purple-50 px-3 py-1 rounded-full font-semibold border border-purple-200 flex items-center gap-1">
              🧠 100% Disability & Neurodiversity Inclusive Focus
            </span>
          </div>
        </div>

        {/* Grid View */}
        {activeTab === 'explore' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrograms.map(program => (
              <div
                key={program.id}
                onClick={() => setSelectedProgram(program)}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-xl transition duration-300 cursor-pointer flex flex-col group"
              >
                <div className="relative h-52 overflow-hidden bg-slate-100">
                  <img
                    src={program.image}
                    alt={program.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="bg-white/95 backdrop-blur-md text-slate-900 text-xs font-extrabold px-2.5 py-1 rounded-lg uppercase tracking-wide shadow-xs">
                      {program.type.replace('-', ' ')}
                    </span>
                    <span className="bg-emerald-600 text-white text-xs font-bold px-2.5 py-1 rounded-lg shadow-xs">
                      {program.city}
                    </span>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-xs font-medium px-2.5 py-1 rounded-md flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{program.rating} ({program.reviewCount})</span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 group-hover:text-emerald-700 transition leading-snug">
                      {program.name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" /> {program.address}
                    </p>
                    <p className="text-sm text-slate-600 mt-3 line-clamp-2">
                      {program.shortDescription}
                    </p>
                  </div>

                  {/* Inclusion badges highlight */}
                  <div className="space-y-2 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <div className="flex flex-wrap gap-1">
                      {program.neurodiversitySupport.map((neuro, i) => (
                        <span key={i} className="text-[10px] bg-purple-100 text-purple-800 px-2 py-0.5 rounded-md font-bold">
                          🧠 {neuro}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {program.accessibility.slice(0, 2).map((acc, i) => (
                        <span key={i} className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded-md font-semibold">
                          ♿ {acc}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex justify-between items-center text-xs text-slate-600">
                      <span className="flex items-center gap-1 font-medium">
                        <Users className="w-3.5 h-3.5 text-emerald-600" /> {program.ageRange}
                      </span>
                      <span className="font-bold text-slate-900 bg-emerald-50 text-emerald-800 px-2.5 py-0.5 rounded-md">
                        {program.cost}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {program.learningStyles.map((style, i) => (
                        <span key={i} className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                          ✨ {style}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Map View */
          <MapView
            programs={filteredPrograms}
            selectedProgram={selectedProgram}
            onSelectProgram={setSelectedProgram}
          />
        )}
      </main>

      {/* Program Detail Modal */}
      {selectedProgram && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="relative h-64 bg-slate-100">
              <img
                src={selectedProgram.image}
                alt={selectedProgram.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedProgram(null)}
                className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white w-9 h-9 rounded-full flex items-center justify-center font-bold text-lg backdrop-blur-md transition"
              >
                ✕
              </button>
              <div className="absolute bottom-4 left-4 flex gap-2">
                <span className="bg-white text-slate-900 text-xs font-bold px-3 py-1 rounded-lg uppercase tracking-wide">
                  {selectedProgram.type.replace('-', ' ')}
                </span>
                <span className="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-lg">
                  {selectedProgram.city}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{selectedProgram.name}</h2>
                <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" /> {selectedProgram.address}
                </p>
              </div>

              {/* Quick stats grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Ages</span>
                  <p className="text-sm font-bold text-slate-900">{selectedProgram.ageRange}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Cost</span>
                  <p className="text-sm font-bold text-slate-900">{selectedProgram.cost}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Involvement</span>
                  <p className="text-sm font-bold text-slate-900">{selectedProgram.parentInvolvement}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400">Vibe</span>
                  <p className="text-sm font-bold text-slate-900">{selectedProgram.religiousAffiliation}</p>
                </div>
              </div>

              {/* Neurodiversity & Accessibility Section */}
              <div className="space-y-3 bg-purple-50/60 p-5 rounded-2xl border border-purple-100">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-purple-900 flex items-center gap-1.5">
                  <Brain className="w-4 h-4 text-purple-700" /> Neurodiversity & Disability Accommodations
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProgram.neurodiversitySupport.map((item, i) => (
                    <span key={i} className="text-xs bg-purple-200/70 text-purple-900 font-bold px-3 py-1 rounded-lg">
                      🧠 {item}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {selectedProgram.accessibility.map((item, i) => (
                    <span key={i} className="text-xs bg-teal-200/60 text-teal-900 font-semibold px-3 py-1 rounded-lg">
                      ♿ {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">About the Program</h4>
                <p className="text-slate-700 leading-relaxed text-sm">
                  {selectedProgram.description}
                </p>
              </div>

              {/* Learning styles */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Supported Learning Styles</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProgram.learningStyles.map((style, i) => (
                    <span key={i} className="text-xs bg-slate-100 text-slate-700 font-medium px-3 py-1 rounded-lg border border-slate-200">
                      ✨ {style}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Calendar className="w-4 h-4 text-emerald-600" />
                  <span className="font-semibold">Schedule:</span> {selectedProgram.schedule}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-700">
                  <Users className="w-4 h-4 text-emerald-600" />
                  <span className="font-semibold">Capacity:</span> {selectedProgram.capacity}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
                <a
                  href={`mailto:${selectedProgram.contactEmail}?subject=Inquiry regarding ${selectedProgram.name} via Hearth & Hive`}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3.5 px-4 rounded-2xl text-center transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <Mail className="w-4 h-4" /> Contact Organizer / Ask About Accommodations
                </a>
                <a
                  href={selectedProgram.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold py-3.5 px-4 rounded-2xl text-center transition flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" /> Visit Website
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Program Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-extrabold text-slate-900">List Your Inclusive Program</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-700 font-bold text-lg">✕</button>
            </div>
            <p className="text-sm text-slate-600 mb-6">
              Run a co-op, microschool, or pod in Orinda or the East Bay? Share how you support diverse learning styles, neurodiversity, or accessibility.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget as HTMLFormElement;
                const formData = new FormData(form);
                const name = formData.get('name') as string;
                const type = formData.get('type') as string;
                const city = formData.get('city') as string;
                const neuroSupports = formData.get('neuroSupports') as string;
                const description = formData.get('description') as string;
                const email = formData.get('email') as string;
                await saveProgramSubmission({ name, type, city, neuroSupports, description, email });
                alert('Submission received! Our curator will review and publish within 24 hours.');
                setShowAddModal(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Program Name</label>
                <input name="name" required type="text" placeholder="e.g. Orinda Inclusive Explorers" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-600" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Program Type</label>
                  <select name="type" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none">
                    <option value="co-op">Co-op</option>
                    <option value="microschool">Microschool</option>
                    <option value="learning-pod">Learning Pod</option>
                    <option value="special-ed-pod">Specialized Pod</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">City / Area</label>
                  <select name="city" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none">
                    <option value="Orinda">Orinda</option>
                    <option value="Lafayette">Lafayette</option>
                    <option value="Walnut Creek">Walnut Creek</option>
                    <option value="Berkeley">Berkeley</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Neurodiversity & Accessibility Support</label>
                <input name="neuroSupports" required type="text" placeholder="e.g. ADHD supportive, Autism-friendly, Wheelchair accessible" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Short Description</label>
                <input name="description" required type="text" placeholder="1-2 sentences about your inclusive community" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Contact Email</label>
                <input name="email" required type="email" placeholder="organizer@example.com" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none" />
              </div>
              <div className="pt-4">
                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl transition shadow-sm">
                  Submit for Inclusion Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-20 py-8 text-center text-xs text-slate-500">
        <p>© 2026 Hearth & Hive • Community-Based Homeschool Directory for Orinda, CA & the East Bay.</p>
        <p className="mt-1 text-slate-400">Dedicated to universal accessibility, neurodiversity inclusion, and empowering every family.</p>
      </footer>
    </div>
  );
}
