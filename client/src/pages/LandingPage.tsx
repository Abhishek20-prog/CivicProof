import React from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  MapPin,
  MessageSquareText,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react'
import { BrandLogo } from '../components'

export const LandingPage: React.FC = () => {
  const { t } = useTranslation()
  const currentYear = new Date().getFullYear()

  return (
    <div className="flex flex-col min-h-screen overflow-x-hidden">
      {/* 1. HERO SECTION — Deep Olive (#304A35) in Light / Deep Charcoal (#18221B) in Dark */}
      <section className="relative bg-[#304A35] dark:bg-[#18221B] text-[#F5F4E9] dark:text-[#EEF1E7] py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-0 right-0 w-[44%] h-full bg-[#243B29] dark:bg-[#243329] rounded-bl-[4.5rem] pointer-events-none"
        />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center relative z-10">
          {/* Hero Copy */}
          <div className="lg:col-span-6 space-y-7 cp-fade-in-up">
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#3D5B43] dark:bg-[#243329] text-[#E5EBDD] dark:text-[#EEF1E7] text-xs sm:text-sm font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-[#C6DE82] dark:bg-[#C1DC7C]" />
              <span>{t('landing.heroBadge')}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl xl:text-[3.65rem] font-extrabold tracking-tight leading-[1.1] text-[#F5F4E9] dark:text-[#EEF1E7]">
              <span className="block">{t('landing.heroTitleLine1')}</span>
              <span className="block">{t('landing.heroTitleLine2')}</span>
              <span className="block text-[#C6DE82] dark:text-[#C1DC7C] mt-1.5">
                {t('landing.heroTitleHighlight')}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#E5EBDD] dark:text-[#B7C3B1] max-w-xl leading-relaxed">
              {t('landing.heroDescription')}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 pt-1">
              <Link
                to="/complaints"
                className="group inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl bg-[#C6DE82] hover:bg-[#b8d46c] dark:bg-[#C1DC7C] dark:hover:bg-[#b2d166] active:scale-[0.98] text-[#304A35] dark:text-[#18221B] font-bold text-base shadow-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6DE82] focus-visible:ring-offset-2 focus-visible:ring-offset-[#304A35]"
              >
                <span>{t('landing.exploreComplaints')}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center justify-center px-7 py-3.5 rounded-2xl bg-[#DCE8D5]/15 hover:bg-[#DCE8D5]/25 dark:bg-[#354B39] dark:hover:bg-[#405945] active:scale-[0.98] text-[#F5F4E9] dark:text-[#EEF1E7] font-bold text-base transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6DE82] focus-visible:ring-offset-2 focus-visible:ring-offset-[#304A35]"
              >
                {t('landing.getStarted')}
              </Link>
            </div>
          </div>

          {/* Right: Layered Complaint Resolution Journey Preview */}
          <div className="lg:col-span-6 cp-fade-in-up cp-delay-1">
            <div className="bg-[#FFFFFF] dark:bg-[#2D3D30] text-[#304A35] dark:text-[#EEF1E7] rounded-[2rem] p-5 sm:p-7 shadow-2xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#687568] dark:text-[#B7C3B1]">
                    {t('landing.previewTitle')}
                  </p>
                  <p className="text-xs font-semibold text-[#304A35]/80 dark:text-[#EEF1E7]/85 mt-0.5">
                    {t('landing.previewCaseId')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E99162] dark:bg-[#E99A6B] text-[#18221B] text-xs font-bold shadow-sm">
                  <Wrench className="h-3.5 w-3.5" />
                  {t('landing.previewStatusBadge')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                {/* Warm Sand Context Block */}
                <div className="sm:col-span-7 bg-[#E9DDC8] dark:bg-[#243329] rounded-2xl p-4 flex flex-col justify-between space-y-3">
                  <div>
                    <h2 className="text-base font-bold text-[#304A35] dark:text-[#EEF1E7] leading-snug">
                      {t('landing.previewIssueTitle')}
                    </h2>
                    <p className="text-xs text-[#304A35]/80 dark:text-[#B7C3B1] mt-2 flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#718B65] dark:text-[#91AD83] shrink-0 mt-0.5" />
                      <span>{t('landing.previewLocation')}</span>
                    </p>
                  </div>
                  <div className="pt-1">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFFFFF] dark:bg-[#354B39] text-xs font-semibold text-[#304A35] dark:text-[#EEF1E7] shadow-sm">
                      <Camera className="h-3.5 w-3.5 text-[#718B65] dark:text-[#91AD83]" />
                      {t('landing.previewEvidenceBadge')}
                    </span>
                  </div>
                </div>

                {/* Muted Teal Location Block */}
                <div className="sm:col-span-5 rounded-2xl bg-[#83AAA0] dark:bg-[#78A99B] text-[#18221B] p-4 flex flex-col justify-between min-h-[132px]">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span>{t('landing.stage1LocationLabel')}</span>
                    <span className="px-2 py-0.5 rounded-md bg-white/85 text-[#18221B] text-[10px] font-extrabold">
                      GPS
                    </span>
                  </div>
                  <div className="my-2 flex items-center justify-center">
                    <div className="h-10 w-10 rounded-full bg-[#304A35] text-[#F5F4E9] flex items-center justify-center shadow-md ring-4 ring-[#C6DE82]">
                      <MapPin className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="text-[11px] font-bold text-center truncate">
                    {t('landing.previewDepartment')}
                  </p>
                </div>
              </div>

              {/* Journey Progress Stepper */}
              <div className="bg-[#E5EBDD] dark:bg-[#243329] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-4 gap-2.5 text-center">
                  {[
                    { label: t('landing.previewStep1'), state: 'done' as const },
                    { label: t('landing.previewStep2'), state: 'done' as const },
                    { label: t('landing.previewStep3'), state: 'active' as const },
                    { label: t('landing.previewStep4'), state: 'pending' as const },
                  ].map((step) => (
                    <div key={step.label} className="space-y-1.5">
                      <div
                        className={`h-2.5 rounded-full transition-all ${
                          step.state === 'done'
                            ? 'bg-[#718B65] dark:bg-[#91AD83]'
                            : step.state === 'active'
                              ? 'bg-[#E99162] dark:bg-[#E99A6B]'
                              : 'bg-[#D8DFD2] dark:bg-[#405141]'
                        }`}
                      />
                      <span
                        className={`block text-[11px] font-semibold truncate ${
                          step.state === 'pending'
                            ? 'text-[#687568] dark:text-[#B7C3B1]'
                            : 'text-[#304A35] dark:text-[#EEF1E7]'
                        }`}
                      >
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <span className="font-semibold text-[#304A35] dark:text-[#EEF1E7] inline-flex items-center gap-1.5">
                    <ClipboardCheck className="h-3.5 w-3.5 text-[#718B65] dark:text-[#91AD83]" />
                    {t('landing.previewWorkOrder')}
                  </span>
                  <span className="text-[#687568] dark:text-[#B7C3B1] inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {t('landing.previewDeadline')}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#C6DE82] dark:bg-[#C1DC7C] text-[#304A35] dark:text-[#18221B] font-bold">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t('landing.previewVerificationBadge')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW CIVICPROOF WORKS — Pale Sage (#E5EBDD) in Light / Dark Sage (#243329) in Dark */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-[#E5EBDD] dark:bg-[#243329]">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#718B65] dark:text-[#C1DC7C]">
                {t('landing.frameworkEyebrow')}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#304A35] dark:text-[#EEF1E7] leading-tight">
                {t('landing.frameworkTitle')}
              </h2>
            </div>
            <p className="text-base text-[#687568] dark:text-[#B7C3B1] max-w-md leading-relaxed">
              {t('landing.frameworkSubtitle')}
            </p>
          </div>

          {/* Stage 01 — Smart Intake: White (#FFFFFF) + Pale Sage (#DCE8D5) + Lime (#C6DE82) */}
          <div className="cp-fade-in-up cp-delay-1 bg-[#FFFFFF] dark:bg-[#2D3D30] rounded-[2rem] p-6 sm:p-10 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#DCE8D5] dark:bg-[#354B39] text-[#304A35] dark:text-[#EEF1E7] text-xs font-bold">
                <Camera className="h-3.5 w-3.5 text-[#718B65] dark:text-[#C1DC7C]" />
                <span>{t('landing.stage1Label')}</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#304A35] dark:text-[#EEF1E7]">
                {t('landing.stage1Title')}
              </h3>
              <p className="text-[#687568] dark:text-[#B7C3B1] leading-relaxed">
                {t('landing.stage1Description')}
              </p>
            </div>

            <div className="lg:col-span-7 bg-[#DCE8D5] dark:bg-[#354B39] rounded-3xl p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-[#304A35] dark:text-[#EEF1E7]">
                  {t('landing.stage1PreviewTitle')}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C6DE82] dark:bg-[#C1DC7C] text-[#304A35] dark:text-[#18221B] font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {t('landing.stage1ScreeningNote')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="bg-[#FFFFFF] dark:bg-[#243329] rounded-2xl p-4 shadow-sm">
                  <p className="text-[#687568] dark:text-[#B7C3B1] font-medium">
                    {t('landing.stage1CategoryLabel')}
                  </p>
                  <p className="text-[#304A35] dark:text-[#EEF1E7] font-bold text-sm mt-1">
                    {t('landing.stage1CategoryValue')}
                  </p>
                </div>
                <div className="bg-[#FFFFFF] dark:bg-[#243329] rounded-2xl p-4 shadow-sm">
                  <p className="text-[#687568] dark:text-[#B7C3B1] font-medium">
                    {t('landing.stage1LocationLabel')}
                  </p>
                  <p className="text-[#304A35] dark:text-[#EEF1E7] font-bold text-sm mt-1 inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#718B65] dark:text-[#C1DC7C] shrink-0" />
                    {t('landing.stage1LocationValue')}
                  </p>
                </div>
              </div>

              <div className="bg-[#FFFFFF] dark:bg-[#243329] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs shadow-sm">
                <span className="text-[#687568] dark:text-[#B7C3B1] font-medium">
                  {t('landing.stage1AttachmentLabel')}
                </span>
                <span className="font-bold text-[#304A35] dark:text-[#EEF1E7]">
                  {t('landing.stage1AttachmentValue')}
                </span>
              </div>
            </div>
          </div>

          {/* Stage 02 — Transparent Action: Warm Sand (#E9DDC8) + White inner surface + Deep Olive (#304A35) + Sage (#718B65) */}
          <div className="cp-fade-in-up cp-delay-2 bg-[#E9DDC8] dark:bg-[#354B39] rounded-[2rem] p-6 sm:p-10 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 lg:order-2 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#304A35] dark:bg-[#D7C8A9] text-[#F5F4E9] dark:text-[#18221B] text-xs font-bold">
                <Wrench className="h-3.5 w-3.5" />
                <span>{t('landing.stage2Label')}</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#304A35] dark:text-[#EEF1E7]">
                {t('landing.stage2Title')}
              </h3>
              <p className="text-[#304A35]/85 dark:text-[#B7C3B1] leading-relaxed">
                {t('landing.stage2Description')}
              </p>
              <div className="pt-2 flex flex-wrap gap-8 text-xs">
                <div>
                  <p className="text-[#304A35]/70 dark:text-[#D7C8A9]">
                    {t('landing.stage2DeptLabel')}
                  </p>
                  <p className="font-bold text-[#304A35] dark:text-[#EEF1E7] mt-0.5 text-sm">
                    {t('landing.stage2DeptValue')}
                  </p>
                </div>
                <div>
                  <p className="text-[#304A35]/70 dark:text-[#D7C8A9]">
                    {t('landing.stage2OrderLabel')}
                  </p>
                  <p className="font-bold text-[#304A35] dark:text-[#EEF1E7] mt-0.5 text-sm">
                    {t('landing.stage2OrderValue')}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 lg:order-1 bg-[#FFFFFF] dark:bg-[#243329] rounded-3xl p-5 sm:p-6 shadow-md space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-[#687568] dark:text-[#B7C3B1]">
                  {t('landing.stage2PreviewTitle')}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#E99162] dark:bg-[#E99A6B] text-[#18221B] font-bold inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {t('landing.stage2Deadline')}
                </span>
              </div>

              <ol className="relative space-y-4 pl-4 before:content-[''] before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[#D8DFD2] dark:before:bg-[#405141]">
                {[
                  { text: t('landing.stage2Step1'), tone: 'bg-[#718B65] text-white dark:bg-[#91AD83] dark:text-[#18221B]' },
                  { text: t('landing.stage2Step2'), tone: 'bg-[#304A35] text-white dark:bg-[#D7C8A9] dark:text-[#18221B]' },
                  { text: t('landing.stage2Step3'), tone: 'bg-[#E99162] text-[#18221B] dark:bg-[#E99A6B]' },
                ].map((item, idx) => (
                  <li key={item.text} className="relative flex items-center gap-3.5 pl-4">
                    <span
                      className={`absolute -left-4 h-6 w-6 rounded-full font-bold flex items-center justify-center text-[11px] shadow-sm ${item.tone}`}
                    >
                      {idx + 1}
                    </span>
                    <span className="font-semibold text-sm text-[#304A35] dark:text-[#EEF1E7]">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Stage 03 — Resolution Review: Muted Teal (#83AAA0) + Pale/White inner surfaces + Deep Olive (#304A35) + Lime (#C6DE82) */}
          <div className="cp-fade-in-up cp-delay-3 bg-[#83AAA0] dark:bg-[#2D3D30] rounded-[2rem] p-6 sm:p-10 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C6DE82] dark:bg-[#C1DC7C] text-[#304A35] dark:text-[#18221B] text-xs font-bold shadow-sm">
                <FileCheck2 className="h-3.5 w-3.5" />
                <span>{t('landing.stage3Label')}</span>
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#304A35] dark:text-[#EEF1E7]">
                {t('landing.stage3Title')}
              </h3>
              <p className="text-[#304A35]/90 dark:text-[#B7C3B1] leading-relaxed">
                {t('landing.stage3Description')}
              </p>
            </div>

            <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#243329] rounded-3xl p-6 sm:p-7 shadow-md space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-[#687568] dark:text-[#B7C3B1]">
                  {t('landing.stage3PreviewTitle')}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#C6DE82] dark:bg-[#C1DC7C] text-[#304A35] dark:text-[#18221B] font-bold">
                  {t('landing.stage3StatusValue')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-[#F5F4E9] dark:bg-[#354B39] rounded-2xl p-4 space-y-2.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#E99162] dark:bg-[#E99A6B] text-[#18221B] font-bold text-[11px]">
                    {t('landing.stage3BeforeLabel')}
                  </span>
                  <div className="h-12 rounded-xl bg-[#FFFFFF] dark:bg-[#243329] flex items-center justify-center text-[#687568] dark:text-[#B7C3B1]">
                    <Camera className="h-5 w-5" />
                  </div>
                </div>
                <div className="bg-[#DCE8D5] dark:bg-[#354B39] rounded-2xl p-4 space-y-2.5">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#C6DE82] dark:bg-[#C1DC7C] text-[#304A35] dark:text-[#18221B] font-bold text-[11px]">
                    {t('landing.stage3AfterLabel')}
                  </span>
                  <div className="h-12 rounded-xl bg-[#FFFFFF] dark:bg-[#243329] flex items-center justify-center text-[#718B65] dark:text-[#C1DC7C]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                </div>
              </div>

              <div className="bg-[#DCE8D5] dark:bg-[#78A99B]/20 text-[#304A35] dark:text-[#EEF1E7] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Users className="h-3.5 w-3.5 text-[#718B65] dark:text-[#78A99B]" />
                  {t('landing.stage3FeedbackValue')}
                </span>
                <span className="inline-flex items-center gap-1.5 font-semibold">
                  <MessageSquareText className="h-3.5 w-3.5 text-[#718B65] dark:text-[#C1DC7C]" />
                  {t('landing.stage3DecisionNote')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FINAL CTA — Deep Olive (#304A35) in Light / Elevated (#354B39) in Dark */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[#304A35] dark:bg-[#354B39] text-[#F5F4E9] dark:text-[#EEF1E7]">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl md:text-[2.65rem] font-extrabold leading-tight max-w-2xl mx-auto text-[#F5F4E9] dark:text-[#EEF1E7]">
            {t('landing.ctaTitle')}
          </h2>
          <p className="text-base sm:text-lg text-[#E5EBDD] dark:text-[#B7C3B1] max-w-2xl mx-auto leading-relaxed">
            {t('landing.ctaDescription')}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-2">
            <Link
              to="/complaints"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-[#C6DE82] hover:bg-[#b8d46c] dark:bg-[#C1DC7C] dark:hover:bg-[#b2d166] active:scale-[0.98] text-[#304A35] dark:text-[#18221B] font-bold text-base shadow-lg transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6DE82] focus-visible:ring-offset-2 focus-visible:ring-offset-[#304A35]"
            >
              <span>{t('landing.ctaPrimary')}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-[0.98] text-[#F5F4E9] dark:text-[#EEF1E7] font-bold text-base transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6DE82] focus-visible:ring-offset-2 focus-visible:ring-offset-[#304A35]"
            >
              {t('landing.ctaSecondary')}
            </Link>
          </div>
        </div>
      </section>

      {/* 4. FOOTER — Warm Sand (#E9DDC8) in Light / Deep Charcoal (#18221B) in Dark */}
      <footer className="bg-[#E9DDC8] dark:bg-[#18221B] text-[#304A35] dark:text-[#EEF1E7] py-12 mt-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <Link to="/" className="inline-flex items-center">
              <BrandLogo imgClassName="h-10" />
            </Link>
            <p className="text-sm text-[#304A35]/80 dark:text-[#B7C3B1] max-w-sm leading-relaxed">
              {t('landing.footerTagline')}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="font-bold text-[#304A35] dark:text-[#EEF1E7]">
              {t('landing.footerPlatformHeading')}
            </p>
            <ul className="space-y-2 text-[#304A35]/80 dark:text-[#B7C3B1]">
              <li>
                <Link to="/complaints" className="hover:text-[#304A35] dark:hover:text-[#EEF1E7] transition-colors">
                  {t('landing.footerComplaints')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#304A35] dark:hover:text-[#EEF1E7] transition-colors">
                  {t('landing.footerSignIn')}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#304A35] dark:hover:text-[#EEF1E7] transition-colors">
                  {t('landing.footerCreateAccount')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="font-bold text-[#304A35] dark:text-[#EEF1E7]">
              {t('landing.footerAccessHeading')}
            </p>
            <p className="text-xs text-[#304A35]/75 dark:text-[#B7C3B1] leading-relaxed">
              {t('landing.footerPendingNote')}
            </p>
            <p className="text-xs text-[#304A35]/75 dark:text-[#B7C3B1] pt-2">
              {t('landing.footerCopyright', { year: currentYear })}
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
