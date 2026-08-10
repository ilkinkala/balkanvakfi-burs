// Balkan Vakfı — Scholarship data layer for the WEB app. Mirrors the mobile
// app's src/lib/scholarship.ts against the SAME Supabase project + RLS.
// All calls run through the browser client (RLS enforces access by auth.uid()).
'use client';

import { createClient } from './supabase/client';
import type {
  ScholarshipApplication,
  ScholarshipFormDraft,
  ScholarshipStatus,
  FamilyResidence,
} from './scholarship-constants';
import { ACTIVE_STATUSES } from './scholarship-constants';

const BUCKET = 'documents';

// ---------------------------------------------------------------------------
// ID + mapping helpers
// ---------------------------------------------------------------------------

/** RFC4122 v4 uuid — names the storage folder BEFORE the row is inserted so
 *  uploads and the row share one id. */
export function newAppId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapRow(r: any): ScholarshipApplication {
  return {
    id: r.id,
    applicantId: r.applicant_id,
    status: r.status,
    fullName: r.full_name ?? '',
    passportNo: r.passport_no ?? '',
    nationalId: r.national_id ?? '',
    email: r.email ?? '',
    phone: r.phone ?? '',
    trAddress: r.tr_address ?? '',
    noTrAddress: !!r.no_tr_address,
    country: r.country ?? '',
    university: r.university ?? '',
    faculty: r.faculty ?? '',
    department: r.department ?? '',
    classYear: r.class_year ?? '',
    repeatedClass: r.repeated_class ?? null,
    primarySchool: r.primary_school ?? '',
    middleSchool: r.middle_school ?? '',
    highSchool: r.high_school ?? '',
    fatherAlive: r.father_alive ?? null,
    fatherJob: r.father_job ?? '',
    fatherAge: r.father_age ?? '',
    motherAlive: r.mother_alive ?? null,
    motherJob: r.mother_job ?? '',
    motherAge: r.mother_age ?? '',
    familyResidence: (r.family_residence ?? '') as FamilyResidence | '',
    noBankAccount: !!r.no_bank_account,
    bankName: r.bank_name ?? '',
    iban: r.iban ?? '',
    instagram: r.instagram ?? '',
    xTwitter: r.x_twitter ?? '',
    facebook: r.facebook ?? '',
    linkedin: r.linkedin ?? '',
    tiktok: r.tiktok ?? '',
    otherSocial: r.other_social ?? '',
    referencePerson: r.reference_person ?? '',
    consentTaahhutname: !!r.consent_taahhutname,
    consentAdli: !!r.consent_adli,
    consentKvkk: !!r.consent_kvkk,
    consentSosyalMedya: !!r.consent_sosyal_medya,
    consentKarneBeyan: !!r.consent_karne_beyan,
    signatureUrl: r.signature_url ?? null,
    passportDocUrl: r.passport_doc_url ?? null,
    transcriptUrl: r.transcript_url ?? null,
    ogrenciBelgesiUrl: r.ogrenci_belgesi_url ?? null,
    photoUrl: r.photo_url ?? null,
    studentPdfUrl: r.student_pdf_url ?? null,
    councilPdfUrl: r.council_pdf_url ?? null,
    feedbackNote: r.feedback_note ?? null,
    rejectReason: r.reject_reason ?? null,
    councilReviewedBy: r.council_reviewed_by ?? null,
    councilReviewedAt: r.council_reviewed_at ?? null,
    adminReviewedBy: r.admin_reviewed_by ?? null,
    adminReviewedAt: r.admin_reviewed_at ?? null,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    submittedAt: r.submitted_at ?? null,
  };
}

function draftToRow(d: ScholarshipFormDraft): Record<string, any> {
  return {
    full_name: d.fullName || null,
    passport_no: d.passportNo || null,
    national_id: d.nationalId || null,
    email: d.email || null,
    phone: d.phone || null,
    tr_address: d.trAddress || null,
    no_tr_address: d.noTrAddress,
    country: d.country || null,
    university: d.university || null,
    faculty: d.faculty || null,
    department: d.department || null,
    class_year: d.classYear || null,
    repeated_class: d.repeatedClass,
    primary_school: d.primarySchool || null,
    middle_school: d.middleSchool || null,
    high_school: d.highSchool || null,
    father_alive: d.fatherAlive,
    father_job: d.fatherJob || null,
    father_age: d.fatherAge || null,
    mother_alive: d.motherAlive,
    mother_job: d.motherJob || null,
    mother_age: d.motherAge || null,
    family_residence: d.familyResidence || null,
    no_bank_account: d.noBankAccount,
    bank_name: d.bankName || null,
    iban: d.iban || null,
    instagram: d.instagram || null,
    x_twitter: d.xTwitter || null,
    facebook: d.facebook || null,
    linkedin: d.linkedin || null,
    tiktok: d.tiktok || null,
    other_social: d.otherSocial || null,
    reference_person: d.referencePerson || null,
    consent_taahhutname: d.consentTaahhutname,
    consent_adli: d.consentAdli,
    consent_kvkk: d.consentKvkk,
    consent_sosyal_medya: d.consentSosyalMedya,
    consent_karne_beyan: d.consentKarneBeyan,
  };
}

// ---------------------------------------------------------------------------
// Storage (private `documents` bucket) — columns store PATHS. Path: <uid>/<appId>/<name>
// ---------------------------------------------------------------------------

/** Upload a File/Blob and return its storage PATH. Throws on error. */
export async function uploadFile(
  userId: string,
  appId: string,
  name: string,
  file: Blob,
  mime: string,
): Promise<string> {
  const supabase = createClient();
  const path = `${userId}/${appId}/${name}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: true,
    contentType: mime,
  });
  if (error) throw error;
  return path;
}

/** Mint a temporary signed URL for a stored path (default 1h). null on failure. */
export async function signedUrl(path: string | null, expiresIn = 3600): Promise<string | null> {
  if (!path) return null;
  const supabase = createClient();
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, expiresIn);
  if (error || !data) return null;
  return data.signedUrl;
}

// ---------------------------------------------------------------------------
// Applicant operations
// ---------------------------------------------------------------------------

export interface SubmitPayload {
  id: string;
  applicantId: string;
  draft: ScholarshipFormDraft;
  signaturePath: string | null;
  passportDocPath: string | null;
  transcriptPath: string | null;
  ogrenciBelgesiPath: string | null;
  photoPath: string | null;
}

function payloadToRow(p: SubmitPayload): Record<string, any> {
  return {
    id: p.id,
    applicant_id: p.applicantId,
    status: 'pending' as ScholarshipStatus,
    ...draftToRow(p.draft),
    consent_at: new Date().toISOString(),
    signature_url: p.signaturePath,
    passport_doc_url: p.passportDocPath,
    transcript_url: p.transcriptPath,
    ogrenci_belgesi_url: p.ogrenciBelgesiPath,
    photo_url: p.photoPath,
    submitted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function createApplication(p: SubmitPayload): Promise<{ error: string | null }> {
  const supabase = createClient();
  const { error } = await supabase.from('scholarship_applications').insert(payloadToRow(p));
  return { error: error?.message ?? null };
}

export async function resubmitApplication(p: SubmitPayload): Promise<{ error: string | null }> {
  const supabase = createClient();
  const row = payloadToRow(p);
  delete (row as any).id;
  delete (row as any).applicant_id;
  row.status = 'pending';
  row.feedback_note = null;
  // A null document path means "keep the file already on record" — drop the
  // key so the update doesn't wipe the existing upload.
  for (const k of ['signature_url', 'passport_doc_url', 'transcript_url', 'ogrenci_belgesi_url', 'photo_url']) {
    if (row[k] == null) delete row[k];
  }
  const { error } = await supabase
    .from('scholarship_applications')
    .update(row)
    .eq('id', p.id);
  return { error: error?.message ?? null };
}

export async function getMyApplication(userId: string): Promise<ScholarshipApplication | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('scholarship_applications')
    .select('*')
    .eq('applicant_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return mapRow(data);
}

export async function hasActiveApplication(userId: string): Promise<boolean> {
  const app = await getMyApplication(userId);
  return !!app && ACTIVE_STATUSES.includes(app.status);
}

// ---------------------------------------------------------------------------
// Reviewer (council + admin) operations
// ---------------------------------------------------------------------------

export interface ReviewApplication extends ScholarshipApplication {
  applicantName: string | null;
}

export async function getReviewApplications(
  statuses?: ScholarshipStatus[],
): Promise<ReviewApplication[]> {
  const supabase = createClient();
  let q = supabase
    .from('scholarship_applications')
    .select('*, profiles:applicant_id (name)')
    .order('created_at', { ascending: false });
  if (statuses && statuses.length) q = q.in('status', statuses);
  const { data, error } = await q;
  if (error || !data) return [];
  return data.map((r: any) => ({
    ...mapRow(r),
    applicantName: r.profiles?.name ?? null,
  }));
}

export async function getReviewApplicationById(id: string): Promise<ReviewApplication | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('scholarship_applications')
    .select('*, profiles:applicant_id (name)')
    .eq('id', id)
    .maybeSingle();
  if (error || !data) return null;
  return { ...mapRow(data), applicantName: (data as any).profiles?.name ?? null };
}

/** Council takes a new (pending) application under review. From this moment the
 *  applicant can no longer edit it — enforced by RLS (student updates are only
 *  allowed while status is pending/revision). */
export async function takeUnderReview(appId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('scholarship_applications')
    .update({ status: 'under_review', updated_at: new Date().toISOString() })
    .eq('id', appId);
  return { error: error?.message ?? null };
}

export async function councilApprove(appId: string, reviewerId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('scholarship_applications')
    .update({
      status: 'admin_review',
      council_reviewed_by: reviewerId,
      council_reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', appId);
  return { error: error?.message ?? null };
}

export async function councilRequestRevision(appId: string, reviewerId: string, note: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('scholarship_applications')
    .update({
      status: 'revision',
      feedback_note: note,
      council_reviewed_by: reviewerId,
      council_reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', appId);
  return { error: error?.message ?? null };
}

export async function rejectApplication(
  appId: string,
  reviewerId: string,
  reason: string | null,
  tier: 'council' | 'admin',
) {
  const supabase = createClient();
  const stamp =
    tier === 'admin'
      ? { admin_reviewed_by: reviewerId, admin_reviewed_at: new Date().toISOString() }
      : { council_reviewed_by: reviewerId, council_reviewed_at: new Date().toISOString() };
  const { error } = await supabase
    .from('scholarship_applications')
    .update({
      status: 'rejected',
      reject_reason: reason,
      ...stamp,
      updated_at: new Date().toISOString(),
    })
    .eq('id', appId);
  return { error: error?.message ?? null };
}

export async function adminApprove(appId: string, adminId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('scholarship_applications')
    .update({
      status: 'approved',
      admin_reviewed_by: adminId,
      admin_reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('id', appId);
  return { error: error?.message ?? null };
}

// ---------------------------------------------------------------------------
// Settings (dated application window)
// ---------------------------------------------------------------------------

export interface ScholarshipSettings {
  isOpen: boolean;
  opensAt: string | null;
  closesAt: string | null;
}

export async function getSettings(): Promise<ScholarshipSettings> {
  const supabase = createClient();
  const { data } = await supabase
    .from('scholarship_settings')
    .select('is_open, opens_at, closes_at')
    .eq('id', 1)
    .maybeSingle();
  return {
    isOpen: !!data?.is_open,
    opensAt: data?.opens_at ?? null,
    closesAt: data?.closes_at ?? null,
  };
}

export function windowOpen(s: ScholarshipSettings): boolean {
  if (!s.isOpen) return false;
  const now = Date.now();
  if (s.opensAt && now < new Date(s.opensAt).getTime()) return false;
  if (s.closesAt && now > new Date(s.closesAt).getTime()) return false;
  return true;
}

export async function updateSettings(
  s: ScholarshipSettings,
  adminId: string,
): Promise<{ error: string | null }> {
  const supabase = createClient();
  const { error } = await supabase
    .from('scholarship_settings')
    .update({
      is_open: s.isOpen,
      opens_at: s.opensAt,
      closes_at: s.closesAt,
      updated_by: adminId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', 1);
  return { error: error?.message ?? null };
}

// ---------------------------------------------------------------------------
// Profile (role) helper
// ---------------------------------------------------------------------------

export interface WebProfile {
  id: string;
  name: string | null;
  email: string | null;
  isAdmin: boolean;
  isCouncilMember: boolean;
}

export async function getMyProfile(): Promise<WebProfile | null> {
  const supabase = createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return null;
  const { data } = await supabase
    .from('profiles')
    .select('id, name, email, is_admin, is_council_member')
    .eq('id', auth.user.id)
    .maybeSingle();
  if (!data) return { id: auth.user.id, name: null, email: auth.user.email ?? null, isAdmin: false, isCouncilMember: false };
  return {
    id: data.id,
    name: data.name ?? null,
    email: data.email ?? auth.user.email ?? null,
    isAdmin: !!data.is_admin,
    isCouncilMember: !!data.is_council_member,
  };
}
