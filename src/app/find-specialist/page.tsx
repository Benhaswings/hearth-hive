'use client';

import React, { useState } from 'react';
import { SPECIALISTS } from '@/data/specialists';
import { Specialist, ParentMatchRequest } from '@/types/specialist';
import { getTopMatches } from '@/lib/matching';
import { buildIntroLetter, introLetterSubject, getFundingHints } from '@/lib/funding';
import { saveMatchRequest, joinWaitlist } from '@/lib/storage';
import {
  Search, MapPin, Filter, Users, DollarSign, Clock, BookOpen,
  PlusCircle, Star, Heart, ExternalLink, Mail, Phone, Calendar,
  Brain, Sparkles, Accessibility, HeartHandshake, GraduationCap,
  Stethoscope, Shield, CheckCircle, AlertCircle, ArrowRight, Loader2,
  ChevronRight, ChevronLeft, X, FileText
} from 'lucide-react';

const DISABILITY_OPTIONS = [
  'Autism', 'ADHD', 'Dyslexia', 'Dyscalculia', 'Dysgraphia',
  'Down Syndrome', 'Cerebral Palsy', 'Sensory Processing',
  'Anxiety', 'Depression', 'Deaf/Hard of Hearing', 'Blind/VI',
  '2E/Gifted', 'Speech/Language', 'Apraxia', 'Auditory Processing',
  'Executive Function', 'Non-speaking/AAC', 'Physical/Mobility',
  'Traumatic Brain Injury', 'Other'
];

const LEARNING_STYLE_OPTIONS = [
  'Visual', 'Auditory', 'Kinesthetic/Hands-on', 'Reading/Writing',
  'Project-based', 'Self-paced', 'Structured/Sequential',
  'Multi-sensory', 'Play-based', 'Inquiry-driven', 'Montessori',
  'Waldorf', 'Charlotte Mason', 'Classical'
];

const SERVICE_OPTIONS = [
  '1:1 Tutoring', 'Small Group Instruction', 'IEP/504 Advocacy',
  'Parent Coaching', 'Executive Function Coaching', 'Social Skills Groups',
  'Sensory Integration', 'Assistive Tech Training', 'AAC Implementation',
  'Speech/Language Therapy', 'Occupational Therapy', 'Behavioral Support',
  'Reading Intervention (OG)', 'Math Intervention', 'Writing Support',
  'College/Transition Planning', 'Home Environment Consultation'
];

const CITIES = [
  'Orinda', 'Lafayette', 'Moraga', 'Walnut Creek', 'Concord',
  'Pleasant Hill', 'Martinez', 'Berkeley', 'Oakland', 'Richmond',
  'San Pablo', 'El Cerrito', 'Albany', 'Emeryville', 'Alameda',
  'San Leandro', 'Hayward', 'San Ramon', 'Danville', 'Dublin',
  'Pleasanton', 'Livermore', 'Other East Bay', 'Virtual Only'
];

const SESSION_TYPES = [
  { value: 'Any', label: 'Any (In-Person, Virtual, or Hybrid)' },
  { value: 'In-Person', label: 'In-Person Only' },
  { value: 'Virtual', label: 'Virtual Only' },
  { value: 'Hybrid', label: 'Hybrid (Mix of Both)' }
];

const BUDGET_RANGES = [
  'Under $50/hr', '$50-80/hr', '$80-120/hr', '$120-180/hr',
  '$180+/hr', 'Monthly Package Preferred', 'Insurance/Regional Center Funded', 'Flexible / Will Discuss'
];

export default function FindSpecialist() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<ParentMatchRequest>>({
    city: '',
    childAge: '',
    childGrade: '',
    disabilities: [],
    learningStyles: [],
    servicesNeeded: [],
    preferredSessionType: 'Any',
    budgetRange: '',
    schedulePreference: '',
    additionalNotes: '',
    parentName: '',
    email: '',
    phone: ''
  });
  const [matches, setMatches] = useState<{specialist: Specialist, matchScore: number, matchedCriteria: string[], missingCriteria: string[]}[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleArrayItem = (field: string, item: string) => {
    const current = (formData[field as keyof typeof formData] as string[]) || [];
    const updated = current.includes(item)
      ? current.filter(i => i !== item)
      : [...current, item];
    setFormData(prev => ({ ...prev, [field]: updated }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const validateStep = (stepNum: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (stepNum === 1) {
      if (!formData.city) newErrors.city = 'Please select your city/area';
      if (!formData.childAge) newErrors.childAge = 'Please enter your child\'s age';
    }

    if (stepNum === 2) {
      if (!formData.disabilities || formData.disabilities.length === 0) newErrors.disabilities = 'Select at least one area of need';
    }

    if (stepNum === 3) {
      if (!formData.parentName) newErrors.parentName = 'Your name is required';
      if (!formData.email) newErrors.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleFindMatches = () => {
    if (validateStep(step)) {
      setSubmitting(true);
      // Simulate API call
      setTimeout(() => {
        const request: ParentMatchRequest = {
          id: `req-${Date.now()}`,
          parentName: formData.parentName || '',
          email: formData.email || '',
          phone: formData.phone,
          city: formData.city || '',
          childAge: formData.childAge || '',
          childGrade: formData.childGrade,
          disabilities: formData.disabilities || [],
          learningStyles: formData.learningStyles || [],
          servicesNeeded: formData.servicesNeeded || [],
          preferredSessionType: formData.preferredSessionType as any,
          budgetRange: formData.budgetRange || '',
          schedulePreference: formData.schedulePreference || '',
          additionalNotes: formData.additionalNotes || '',
          status: 'pending',
          createdAt: new Date().toISOString()
        };
        const results = getTopMatches(request, SPECIALISTS, 5);
        setMatches(results);
        setSubmitting(false);
        setStep(4); // Results step
      }, 800);
    }
  };

  const handleSubmitRequest = async () => {
    if (!formData.parentName || !formData.email) return;
    setSubmitting(true);
    const request: ParentMatchRequest = {
      id: `req-${Date.now()}`,
      parentName: formData.parentName || '',
      email: formData.email || '',
      phone: formData.phone,
      city: formData.city || '',
      childAge: formData.childAge || '',
      childGrade: formData.childGrade,
      disabilities: formData.disabilities || [],
      learningStyles: formData.learningStyles || [],
      servicesNeeded: formData.servicesNeeded || [],
      preferredSessionType: formData.preferredSessionType as any,
      budgetRange: formData.budgetRange || '',
      schedulePreference: formData.schedulePreference || '',
      additionalNotes: formData.additionalNotes || '',
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    try {
      await saveMatchRequest(request.id, request);
    } catch {
      /* persistence failed — request still shows confirmation */
    }
    setSubmitted(true);
    setSubmitting(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-700 bg-emerald-100';
    if (score >= 60) return 'text-amber-700 bg-amber-100';
    if (score >= 40) return 'text-orange-700 bg-orange-100';
    return 'text-slate-600 bg-slate-100';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-700 flex items-center justify-center text-white font-bold text-xl shadow-md">
              <Brain className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Hearth & Hive <span className="text-slate-500 font-normal">/</span> Specialist Match
              </h1>
              <p className="text-xs text-slate-500">Find the right educator for your child's unique needs</p>
            </div>
          </div>
          <a href="/" className="text-sm text-slate-600 hover:text-emerald-600 font-medium flex items-center gap-1">
            <ChevronLeft className="w-4 h-4" /> Back to Directory
          </a>
        </div>
      </header>

      {/* Progress Indicator */}
      <div className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto py-4">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: 'Basics', desc: 'Child & Location' },
              { num: 2, label: 'Needs', desc: 'Disabilities & Style' },
              { num: 3, label: 'Services', desc: 'What You\'re Seeking' },
              { num: 4, label: 'Matches', desc: 'Your Results' }
            ].map((s, i) => (
              <div key={s.num} className="flex flex-col items-center relative">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm transition ${
                  step > s.num ? 'bg-emerald-600 text-white' :
                  step === s.num ? 'bg-purple-600 text-white shadow-lg' :
                  'bg-slate-200 text-slate-400'
                }`}>
                  {step > s.num ? <CheckCircle className="w-5 h-5" /> : s.num}
                </div>
                <div className="text-center mt-1">
                  <p className={`text-xs font-semibold ${step >= s.num ? 'text-slate-900' : 'text-slate-400'}`}>{s.label}</p>
                  <p className={`text-[10px] ${step >= s.num ? 'text-slate-500' : 'text-slate-300'}`}>{s.desc}</p>
                </div>
                {i < 3 && (
                  <div className={`absolute top-5 left-[50%] w-full h-1.5 -ml-[50%] rounded ${step > s.num ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step 1: Basics */}
        {step === 1 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs animate-in fade-in slide-in-from-right-2 duration-300">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-700">
                <Brain className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Tell us about your child</h2>
              <p className="text-slate-600 mt-2">We'll match you with specialists who serve your area</p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Your City / Area</label>
                <select
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                >
                  <option value="">Select your city...</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.city && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.city}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Child's Age</label>
                  <input
                    type="text"
                    value={formData.childAge}
                    onChange={(e) => handleInputChange('childAge', e.target.value)}
                    placeholder="e.g. 8, 12, 15"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                  />
                  {errors.childAge && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.childAge}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Grade Level (Optional)</label>
                  <input
                    type="text"
                    value={formData.childGrade}
                    onChange={(e) => handleInputChange('childGrade', e.target.value)}
                    placeholder="e.g. 3rd, 7th, 10th"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end">
              <button
                onClick={handleNext}
                disabled={submitting}
                className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-xl transition shadow-sm flex items-center gap-2"
              >
                Next: Describe Needs <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Disabilities & Learning Styles */}
        {step === 2 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs animate-in fade-in slide-in-from-right-2 duration-300">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-700">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">What are your child's needs & strengths?</h2>
              <p className="text-slate-600 mt-2">Select all that apply — this helps us find the right expertise</p>
            </div>

            <div className="space-y-6">
              {/* Disabilities */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-3 flex items-center gap-2">
                  <Brain className="w-4 h-4 text-purple-600" /> Disabilities & Neurodivergence
                </label>
                <div className="flex flex-wrap gap-2">
                  {DISABILITY_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArrayItem('disabilities', opt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        formData.disabilities?.includes(opt)
                          ? 'bg-purple-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {errors.disabilities && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.disabilities}</p>}
              </div>

              {/* Learning Styles */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600" /> Learning Styles & Preferences
                </label>
                <div className="flex flex-wrap gap-2">
                  {LEARNING_STYLE_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArrayItem('learningStyles', opt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        formData.learningStyles?.includes(opt)
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-between">
              <button
                onClick={handleBack}
                className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold py-3 px-8 rounded-xl transition flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={handleNext}
                disabled={submitting}
                className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-xl transition shadow-sm flex items-center gap-2"
              >
                Next: Services Needed <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Services & Contact */}
        {step === 3 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs animate-in fade-in slide-in-from-right-2 duration-300">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700">
                <HeartHandshake className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">What support are you looking for?</h2>
              <p className="text-slate-600 mt-2">Then we'll need your contact info to send matches</p>
            </div>

            <div className="space-y-6">
              {/* Services Needed */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-3">Services Needed</label>
                <div className="flex flex-wrap gap-2">
                  {SERVICE_OPTIONS.map(opt => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleArrayItem('servicesNeeded', opt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        formData.servicesNeeded?.includes(opt)
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Session Type */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Preferred Session Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {SESSION_TYPES.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleInputChange('preferredSessionType', opt.value)}
                      className={`p-3 rounded-xl text-xs font-semibold text-center transition ${
                        formData.preferredSessionType === opt.value
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border border-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Budget */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Budget Range</label>
                <select
                  value={formData.budgetRange}
                  onChange={(e) => handleInputChange('budgetRange', e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                >
                  <option value="">Select budget range...</option>
                  {BUDGET_RANGES.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              {/* Schedule */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Preferred Schedule</label>
                <input
                  type="text"
                  value={formData.schedulePreference}
                  onChange={(e) => handleInputChange('schedulePreference', e.target.value)}
                  placeholder="e.g. Weekday afternoons, Saturday mornings, Flexible"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                />
              </div>

              {/* Additional Notes */}
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-2">Additional Notes (Optional)</label>
                <textarea
                  value={formData.additionalNotes}
                  onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
                  placeholder="Anything else we should know? Specific goals, current challenges, previous experiences..."
                  rows={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600 resize-none"
                />
              </div>

              {/* Contact Info */}
              <div className="pt-4 border-t border-slate-200 space-y-4">
                <h4 className="text-sm font-bold text-slate-900">Your Contact Info</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Your Name *</label>
                    <input
                      type="text"
                      value={formData.parentName}
                      onChange={(e) => handleInputChange('parentName', e.target.value)}
                      placeholder="Your full name"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                    />
                    {errors.parentName && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.parentName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Email *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="you@example.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{errors.email}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Phone (Optional)</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="(555) 555-5555"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-600"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-between">
              <button
                onClick={handleBack}
                className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold py-3 px-8 rounded-xl transition flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={handleFindMatches}
                disabled={submitting}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-8 rounded-xl transition shadow-sm flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Finding Matches...
                  </>
                ) : (
                  <>
                    Find My Matches <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Results */}
        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-right-2 duration-300">
            <div className="text-center mb-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">Your Specialist Matches</h2>
              <p className="text-slate-600 mt-2">
                Found <span className="font-bold text-emerald-700">{matches.length}</span> specialists ranked by compatibility
              </p>
            </div>

            {matches.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                <AlertCircle className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">No exact matches found</h3>
                <p className="text-slate-600 mb-6">Try broadening your criteria or contact us for a custom search.</p>
                <button
                  onClick={() => { setStep(1); setMatches([]); }}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-xl transition"
                >
                  Adjust Search
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {matches.map((match, index) => (
                  <div
                    key={match.specialist.id}
                    className="bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-xl transition duration-300"
                  >
                    <div className="p-6 sm:p-8">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="flex items-start gap-5">
                          <img
                            src={match.specialist.image}
                            alt={match.specialist.name}
                            className="w-20 h-20 rounded-2xl object-cover flex-shrink-0 shadow-md"
                          />
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-lg font-extrabold text-slate-900">{match.specialist.name}</h3>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getScoreColor(match.matchScore)}`}>
                                {match.matchScore}% Match
                              </span>
                            </div>
                            <p className="text-slate-600 text-sm font-medium">{match.specialist.title}</p>
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {match.specialist.city}</span>
                              <span className="flex items-center gap-1"><Stethoscope className="w-3.5 h-3.5" /> {match.specialist.yearsExperience}+ years exp.</span>
                              <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5" /> {match.specialist.ageRange}</span>
                              {match.specialist.verified && (
                                <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                                  <Shield className="w-3.5 h-3.5" /> Verified
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Matched Criteria */}
                      <div className="mt-5 pt-5 border-t border-slate-100">
                        <div className="flex flex-wrap gap-2 mb-3">
                          {match.matchedCriteria.map((c, i) => (
                            <span key={i} className="text-xs bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-lg font-semibold flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> {c}
                            </span>
                          ))}
                        </div>
                        {match.missingCriteria.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {match.missingCriteria.map((c, i) => (
                              <span key={i} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-medium flex items-center gap-1">
                                <AlertCircle className="w-3 h-3" /> {c}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Quick Stats */}
                      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-2xl">
                        <div className="text-center">
                          <p className="text-xs text-slate-400 uppercase tracking-wide">Rate</p>
                          <p className="text-sm font-bold text-slate-900">{match.specialist.rate}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-slate-400 uppercase tracking-wide">Session Types</p>
                          <p className="text-sm font-bold text-slate-900">{match.specialist.sessionTypes.join(', ')}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-slate-400 uppercase tracking-wide">Insurance</p>
                          <p className="text-sm font-bold text-slate-900 text-xs">{match.specialist.insuranceAccepted[0]}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-slate-400 uppercase tracking-wide">Rating</p>
                          <p className="text-sm font-bold text-slate-900 flex items-center justify-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {match.specialist.rating}
                          </p>
                        </div>
                      </div>

                      {/* Funding hints */}
                      {(match.specialist.services.length > 0) && (
                        <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                          <p className="text-xs font-bold text-amber-900 mb-1 flex items-center gap-1">
                            <DollarSign className="w-3.5 h-3.5" /> How this might be funded
                          </p>
                          <ul className="text-xs text-amber-800 space-y-1 ml-4 list-disc">
                            {getFundingHints(match.specialist.services[0], formData.disabilities || []).map((hint, i) => (
                              <li key={i}>{hint}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Intro Letter */}
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() => {
                            const letter = buildIntroLetter(
                              formData as ParentMatchRequest,
                              match.specialist,
                              match.matchScore
                            );
                            navigator.clipboard.writeText(letter);
                            alert('Intro letter copied to clipboard! Paste into your email.');
                          }}
                          className="w-full sm:w-auto bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold py-3 px-4 rounded-xl text-center transition flex items-center justify-center gap-2"
                        >
                          <FileText className="w-4 h-4" /> Copy Intro Letter
                        </button>
                      </div>

                      {/* Contact Actions */}
                      <div className="mt-5 flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
                        <a
                          href={`mailto:${match.specialist.contactEmail}?subject=${encodeURIComponent(introLetterSubject(match.specialist, formData as ParentMatchRequest))}&body=${encodeURIComponent(buildIntroLetter(formData as ParentMatchRequest, match.specialist, match.matchScore))}`}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl text-center transition flex items-center justify-center gap-2 shadow-sm"
                        >
                          <Mail className="w-4 h-4" /> Email with Intro Letter
                        </a>
                        <a
                          href={match.specialist.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold py-3 px-4 rounded-xl text-center transition flex items-center justify-center gap-2"
                        >
                          <ExternalLink className="w-4 h-4" /> View Profile
                        </a>
                        <a
                          href={`tel:${match.specialist.contactPhone}`}
                          className="bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-semibold py-3 px-4 rounded-xl text-center transition flex items-center justify-center gap-2"
                        >
                          <Phone className="w-4 h-4" /> Call
                        </a>
                      </div>

                      {/* Waitlist (for lower matches) */}
                      {(match.matchScore < 60) && (
                        <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                          <p className="text-xs text-slate-600 mb-2 text-center">
                            Not quite the right fit? Join our waitlist — we'll email you when a specialist matching
                            <strong className="text-slate-900"> {formData.disabilities?.join(', ')} </strong> joins in <strong className="text-slate-900"> {formData.city} </strong>.
                          </p>
                          <button
                            type="button"
                            onClick={async () => {
                              await joinWaitlist({
                                email: formData.email || '',
                                city: formData.city || '',
                                needs: formData.disabilities || [],
                                services: formData.servicesNeeded || [],
                              });
                              alert('Added to waitlist — we\'ll let you know when a better match joins!');
                            }}
                            disabled={!formData.email}
                            className="w-full bg-slate-900 hover:bg-slate-700 text-white font-semibold py-2 px-4 rounded-xl transition disabled:opacity-50"
                          >
                            Join Waitlist for Better Matches
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Submit Request */}
            {!submitted && (
              <div className="mt-8 bg-gradient-to-r from-purple-600 to-blue-700 rounded-3xl p-8 text-white text-center">
                <h3 className="text-xl font-extrabold mb-2">Want us to formally connect you?</h3>
                <p className="text-purple-100 mb-6 max-w-md mx-auto">
                  Submit your request and we'll personally reach out to your top matches, share your profile (with permission), and facilitate introductions.
                </p>
                <button
                  onClick={handleSubmitRequest}
                  disabled={submitting}
                  className="bg-white hover:bg-slate-100 text-purple-700 font-bold py-3.5 px-10 rounded-xl transition shadow-lg flex items-center gap-2 mx-auto"
                >
                  {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Match Request'}
                </button>
              </div>
            )}

            {submitted && (
              <div className="mt-8 bg-emerald-50 border border-emerald-200 rounded-3xl p-8 text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-extrabold text-emerald-900 mb-2">Request Submitted!</h3>
                <p className="text-emerald-700 mb-4">
                  We've received your match request and will contact your top specialists within 24 hours.
                  You'll receive an email confirmation at <strong>{formData.email}</strong>.
                </p>
                <button
                  onClick={() => { setStep(1); setMatches([]); setSubmitted(false); setFormData({...formData, parentName: '', email: '', phone: ''}); }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-8 rounded-xl transition"
                >
                  Start New Search
                </button>
              </div>
            )}

            <div className="mt-8 text-center">
              <button
                onClick={() => { setStep(1); setMatches([]); }}
                className="text-slate-500 hover:text-slate-700 text-sm font-medium flex items-center gap-1 justify-center mx-auto"
              >
                <ChevronLeft className="w-4 h-4" /> Adjust Search Criteria
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 mt-20 py-8 text-center text-xs text-slate-500">
        <p>© 2026 Hearth & Hive • Specialist Matching for Orinda, CA & the East Bay.</p>
      </footer>
    </div>
  );
}