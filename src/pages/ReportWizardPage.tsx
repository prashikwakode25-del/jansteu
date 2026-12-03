import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { jsPDF } from 'jspdf';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  Loader2,
  LocateFixed,
  Mail,
  Mic,
  MicOff,
  Share2,
  Sparkles,
  ThumbsUp,
  Upload,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { LiveMapCanvas, PlacesSearchBox } from '../components/LiveMapCanvas';
import { ResilientImage } from '../components/ResilientImage';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { useReports } from '../context/ReportsContext';
import { PHOTO_POTHOLE_BEFORE } from '../data/puneSeedReports';
import { compressImageToDataUrl, uploadIssuePhoto } from '../lib/storage';
import type {
  AIAnalysisResult,
  CivicReport,
  Department,
  IssueType,
  Severity,
} from '../types';
import {
  DEPARTMENTS,
  findNearbyDuplicates,
  inferPuneWardFromCoords,
  ISSUE_TYPES,
  PUNE_CENTER,
} from '../utils/civicLogic';

interface Props {
  onNavigate: (path: string) => void;
}

export function ReportWizardPage({ onNavigate }: Props) {
  const { language, t, triggerMapsQuotaExceeded } = useApp();
  const { user, profile } = useAuth();
  const { reports, createReport, toggleUpvote, upvotedReportIds } = useReports();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [photoPreview, setPhotoPreview] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Step 2 editable fields
  const [issueType, setIssueType] = useState<IssueType>('Pothole');
  const [severity, setSeverity] = useState<Severity>('medium');
  const [department, setDepartment] = useState<Department>('Roads');
  const [shortDescription, setShortDescription] = useState('');

  // Step 3 location fields
  const [lat, setLat] = useState(PUNE_CENTER.lat);
  const [lng, setLng] = useState(PUNE_CENTER.lng);
  const [address, setAddress] = useState('Fergusson College Rd, Shivajinagar, Pune');
  const [ward, setWard] = useState('Shivajinagar');
  const [locating, setLocating] = useState(false);
  const [supportedDupId, setSupportedDupId] = useState<string | null>(null);

  // Step 4 letter & voice fields
  const [letter, setLetter] = useState('');
  const [draftingLetter, setDraftingLetter] = useState(false);
  const [listening, setListening] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] = useState<CivicReport | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const nearbyDuplicates = useMemo(
    () => findNearbyDuplicates(reports, lat, lng, issueType, 50),
    [reports, lat, lng, issueType]
  );

  const reverseGeocode = async (nextLat: number, nextLng: number) => {
    setLat(nextLat);
    setLng(nextLng);
    try {
      const res = await fetch(
        `/api/maps/reverse-geocode?lat=${nextLat}&lng=${nextLng}`
      );
      const data = (await res.json()) as {
        address?: string;
        ward?: string;
        quotaExceeded?: boolean;
      };
      if (res.status === 429 || data.quotaExceeded) {
        triggerMapsQuotaExceeded();
      }
      if (data.address) setAddress(data.address);
      if (data.ward) setWard(data.ward);
      else setWard(inferPuneWardFromCoords(nextLat, nextLng, data.address || ''));
    } catch {
      const inferred = inferPuneWardFromCoords(nextLat, nextLng);
      setWard(inferred);
      setAddress(`${inferred}, Pune, Maharashtra`);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiError(null);
    const compressed = await compressImageToDataUrl(file);
    setPhotoPreview(compressed);
  };

  const handleUseSamplePhoto = async () => {
    setAiError(null);
    const compressed = await compressImageToDataUrl(PHOTO_POTHOLE_BEFORE);
    setPhotoPreview(compressed);
  };

  const runGeminiAnalysis = async () => {
    if (!photoPreview) return;
    setStep(2);
    setAnalyzing(true);
    setAiError(null);

    try {
      const compressed = await compressImageToDataUrl(photoPreview, 900, 0.72);
      const res = await fetch('/api/gemini/analyze-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: compressed,
          mimeType: 'image/jpeg',
          language,
        }),
      });
      const data = (await res.json()) as AIAnalysisResult & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || 'AI analysis failed.');
      }
      if (ISSUE_TYPES.includes(data.issue_type)) setIssueType(data.issue_type);
      if (data.severity === 'low' || data.severity === 'medium' || data.severity === 'high') {
        setSeverity(data.severity);
      }
      if (DEPARTMENTS.includes(data.responsible_department)) {
        setDepartment(data.responsible_department);
      }
      if (data.short_description) setShortDescription(data.short_description);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to analyze photo.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDetectGps = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      void reverseGeocode(18.5227, 73.8415).finally(() => setLocating(false));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void reverseGeocode(pos.coords.latitude, pos.coords.longitude).finally(
          () => setLocating(false)
        );
      },
      () => {
        void reverseGeocode(18.5227, 73.8415).finally(() => setLocating(false));
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const generateLetter = async (voiceTranscript?: string) => {
    setDraftingLetter(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/gemini/draft-letter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          issueType,
          severity,
          shortDescription,
          department,
          address,
          ward,
          userName: profile?.displayName || user?.displayName || 'Pune Citizen',
          language,
          voiceTranscript,
          currentLetter: letter,
        }),
      });
      const data = (await res.json()) as { letter?: string; error?: string };
      if (!res.ok) throw new Error(data.error || 'Could not generate letter.');
      if (data.letter) setLetter(data.letter);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to generate complaint letter.'
      );
    } finally {
      setDraftingLetter(false);
    }
  };

  useEffect(() => {
    if (step === 4 && !letter && !draftingLetter) {
      void generateLetter();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const handleVoiceInput = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setSubmitError('Speech recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang =
      language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setListening(false);
      if (transcript.trim()) {
        void generateLetter(transcript);
      }
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const handleDownloadPdf = () => {
    const docPdf = new jsPDF();
    docPdf.setFontSize(14);
    docPdf.text('JanSetu Civic Complaint', 16, 20);
    docPdf.setFontSize(10);
    docPdf.text(`Issue: ${issueType} (${severity}) · Department: ${department}`, 16, 30);
    docPdf.text(`Location: ${address} (Ward: ${ward})`, 16, 37);
    docPdf.line(16, 42, 194, 42);
    const lines = docPdf.splitTextToSize(letter || shortDescription, 175);
    docPdf.text(lines, 16, 52);
    docPdf.save(`JanSetu_Complaint_${ward}.pdf`);
  };

  const handleSubmit = async () => {
    if (!photoPreview || !shortDescription.trim() || !letter.trim()) {
      setSubmitError('Please ensure photo, description, and complaint letter are filled.');
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const safePhoto = await uploadIssuePhoto(
        photoPreview,
        `reports/${user?.uid || 'anon'}/${Date.now()}.jpg`
      );
      const created = await createReport({
        issueType,
        severity,
        shortDescription,
        department,
        address,
        ward,
        lat,
        lng,
        photoUrl: safePhoto,
        complaintLetter: letter,
        language,
      });
      setSubmittedReport(created);
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit report.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedReport) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 pb-24">
        <motion.div
          initial={{ scale: 0.96, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 text-center shadow-sm"
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-[#138808] dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-[#0B1F3A] dark:text-white">
            {t.wizard.successTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            {t.wizard.successSub}
          </p>

          <div className="my-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.wizard.reportIdLabel}
            </p>
            <p className="text-xl font-mono-tabular font-bold text-[#0B1F3A] dark:text-white mt-1">
              {submittedReport.id}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onNavigate(`/reports/${submittedReport.id}`)}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] font-semibold text-sm cursor-pointer"
            >
              {t.wizard.viewReport}
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmittedReport(null);
                setStep(1);
                setPhotoPreview('');
                setShortDescription('');
                setLetter('');
              }}
              className="flex-1 py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-[#0B1F3A] dark:text-slate-200 cursor-pointer"
            >
              {t.wizard.reportAnother}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const stepsMeta = [
    { num: 1, label: t.wizard.step1 },
    { num: 2, label: t.wizard.step2 },
    { num: 3, label: t.wizard.step3 },
    { num: 4, label: t.wizard.step4 },
  ];

  const emailHref = `mailto:complaints@punecorporation.org?subject=${encodeURIComponent(
    `JanSetu Civic Complaint: ${issueType} (${ward})`
  )}&body=${encodeURIComponent(letter)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `JanSetu Civic Report (${ward} - ${issueType})\nLocation: ${address}\n\n${letter}`
  )}`;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 pb-24">
      <h1 className="text-2xl sm:text-3xl font-heading font-bold text-[#0B1F3A] dark:text-white mb-6">
        {t.wizard.title}
      </h1>

      {/* 4-Step Progress Bar */}
      <div className="mb-8">
        <div className="grid grid-cols-4 gap-2 mb-2">
          {stepsMeta.map((s) => (
            <div key={s.num} className="flex flex-col">
              <div
                className={`h-1.5 rounded-full transition-colors ${
                  step >= s.num
                    ? 'bg-[#FF9933]'
                    : 'bg-slate-200 dark:bg-slate-800'
                }`}
              />
              <span
                className={`mt-2 text-xs font-medium truncate ${
                  step === s.num
                    ? 'text-[#0B1F3A] dark:text-white font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {s.num}. {s.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* STEP 1: PHOTO */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5"
          >
            <div>
              <h2 className="text-lg font-heading font-semibold text-[#0B1F3A] dark:text-white">
                {t.wizard.uploadTitle}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {t.wizard.uploadHint}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
              aria-label={t.wizard.cameraBtn}
            />

            {photoPreview ? (
              <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
                <ResilientImage
                  src={photoPreview}
                  alt="Civic issue preview"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-56 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-[#FF9933] transition-colors flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400 cursor-pointer"
              >
                <Upload className="w-8 h-8 text-[#FF9933]" />
                <span className="text-sm font-medium">{t.wizard.cameraBtn}</span>
              </button>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{t.wizard.cameraBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleUseSamplePhoto()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <span>{t.wizard.sampleBtn}</span>
                </button>
              </div>

              <button
                type="button"
                disabled={!photoPreview}
                onClick={() => void runGeminiAnalysis()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF9933] text-[#0B1F3A] font-semibold text-sm hover:bg-[#f28a22] disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t.wizard.analyzeBtn}</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 2: AI ANALYSIS */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5"
          >
            {analyzing ? (
              <div className="py-12 flex flex-col items-center text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
                  className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-[#FF9933] flex items-center justify-center mb-4"
                >
                  <Sparkles className="w-6 h-6" />
                </motion.div>
                <h2 className="text-lg font-heading font-semibold text-[#0B1F3A] dark:text-white">
                  {t.wizard.analyzingTitle}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
                  {t.wizard.analyzingSub}
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-lg font-heading font-semibold text-[#0B1F3A] dark:text-white">
                    {t.wizard.aiResultTitle}
                  </h2>
                  <button
                    type="button"
                    onClick={() => void runGeminiAnalysis()}
                    className="text-xs font-medium text-[#FF9933] hover:underline cursor-pointer"
                  >
                    Re-run AI
                  </button>
                </div>

                {aiError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{aiError} You can still fill the details manually below.</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="ai-issue-type"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      {t.wizard.issueType}
                    </label>
                    <select
                      id="ai-issue-type"
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value as IssueType)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white"
                    >
                      {ISSUE_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {t.issues[type]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ai-severity"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      {t.wizard.severity}
                    </label>
                    <select
                      id="ai-severity"
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value as Severity)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white"
                    >
                      <option value="low">{t.severities.low}</option>
                      <option value="medium">{t.severities.medium}</option>
                      <option value="high">{t.severities.high}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="ai-dept"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      {t.wizard.department}
                    </label>
                    <select
                      id="ai-dept"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value as Department)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {t.departments[d]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ai-desc"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                  >
                    {t.wizard.description}
                  </label>
                  <textarea
                    id="ai-desc"
                    rows={3}
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                    placeholder="Describe the civic problem clearly..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#FF9933]"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    {t.wizard.back}
                  </button>
                  <button
                    type="button"
                    disabled={shortDescription.trim().length < 5}
                    onClick={() => setStep(3)}
                    className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] text-sm font-semibold disabled:opacity-50 cursor-pointer"
                  >
                    {t.wizard.nextLocation}
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* STEP 3: LOCATION & DUPLICATE DETECTION */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <PlacesSearchBox
                  placeholder={t.wizard.searchPlace}
                  onSelectLocation={(newLat, newLng, newAddr) => {
                    setLat(newLat);
                    setLng(newLng);
                    setAddress(newAddr);
                    setWard(inferPuneWardFromCoords(newLat, newLng, newAddr));
                  }}
                />
              </div>
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={locating}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-white hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap shrink-0"
              >
                {locating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <LocateFixed className="w-4 h-4 text-[#FF9933]" />
                )}
                <span>{t.wizard.detectGps}</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.wizard.dragHint}
            </p>

            <div className="h-72 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <LiveMapCanvas
                center={{ lat, lng }}
                zoom={15}
                draggablePinPosition={{ lat, lng }}
                onDraggablePinMove={(newLat, newLng) =>
                  void reverseGeocode(newLat, newLng)
                }
                heightClass="h-full"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="sm:col-span-2">
                <label
                  htmlFor="wizard-address"
                  className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                >
                  {t.wizard.selectedAddress}
                </label>
                <input
                  id="wizard-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white"
                />
              </div>
              <div>
                <label
                  htmlFor="wizard-ward"
                  className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
                >
                  {t.wizard.wardLabel}
                </label>
                <input
                  id="wizard-ward"
                  type="text"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-white"
                />
              </div>
            </div>

            {/* Duplicate Detection Banner */}
            {nearbyDuplicates.length > 0 && (
              <div
                role="region"
                aria-label="Duplicate report detected"
                className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                      {t.wizard.duplicateTitle}
                    </h3>
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-0.5">
                      {t.wizard.duplicateSub} ({Math.round(nearbyDuplicates[0].distanceMeters)} m away ·{' '}
                      {nearbyDuplicates[0].report.address})
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const targetId = nearbyDuplicates[0].report.id;
                      await toggleUpvote(targetId);
                      setSupportedDupId(targetId);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-semibold cursor-pointer"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>
                      {upvotedReportIds.has(nearbyDuplicates[0].report.id) ||
                      supportedDupId === nearbyDuplicates[0].report.id
                        ? t.wizard.supportedSuccess
                        : t.wizard.supportInstead}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate(`/reports/${nearbyDuplicates[0].report.id}`)
                    }
                    className="text-xs font-medium text-[#0B1F3A] dark:text-amber-200 underline cursor-pointer px-2 py-1"
                  >
                    {t.wizard.viewReport}
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {t.wizard.back}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLetter('');
                  setStep(4);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] dark:bg-[#FF9933] text-white dark:text-[#0B1F3A] text-sm font-semibold cursor-pointer"
              >
                {t.wizard.nextLetter}
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: COMPLAINT LETTER + VOICE + EXPORT */}
        {step === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-heading font-semibold text-[#0B1F3A] dark:text-white">
                {t.wizard.letterTitle}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  disabled={listening || draftingLetter}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                    listening
                      ? 'bg-red-50 dark:bg-red-950/40 text-red-600 border-red-200'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-white border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {listening ? (
                    <MicOff className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5 text-[#FF9933]" />
                  )}
                  <span>
                    {listening ? t.wizard.voiceListening : t.wizard.voiceBtn}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void generateLetter()}
                  disabled={draftingLetter}
                  className="px-3 py-1.5 rounded-xl text-xs font-medium text-[#FF9933] border border-[#FF9933]/40 hover:bg-amber-50 dark:hover:bg-amber-950/30 cursor-pointer"
                >
                  {t.wizard.regenerateBtn}
                </button>
              </div>
            </div>

            {draftingLetter ? (
              <div className="h-52 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-[#FF9933]" />
                <span>Drafting formal municipal letter...</span>
              </div>
            ) : (
              <textarea
                aria-label={t.wizard.letterTitle}
                rows={9}
                value={letter}
                onChange={(e) => setLetter(e.target.value)}
                className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#0B1F3A] dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF9933]"
              />
            )}

            {submitError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300"
              >
                {submitError}
              </div>
            )}

            {/* Action & Export Row */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={!letter}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.wizard.downloadPdf}</span>
              </button>
              <a
                href={emailHref}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{t.wizard.sendEmail}</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-[#138808] dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{t.wizard.shareWhatsapp}</span>
              </a>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                {t.wizard.back}
              </button>
              <button
                type="button"
                disabled={submitting || draftingLetter || !letter.trim()}
                onClick={() => void handleSubmit()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#138808] text-white text-sm font-semibold hover:bg-[#0f6d06] disabled:opacity-50 cursor-pointer shadow-xs"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? t.wizard.submitting : t.wizard.submitReport}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
