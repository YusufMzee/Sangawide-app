import { useRef, useState } from 'react';
import {
  BadgeCheck,
  Clock3,
  Image as ImageIcon,
  Loader2,
  Phone,
  ShieldCheck,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  SUBSCRIPTION_ACCESS_MONTHS,
  SUBSCRIPTION_AIRTEL_NUMBER,
  SUBSCRIPTION_ACCOUNT_NAME,
  SUBSCRIPTION_AMOUNT_MWK,
  SUBSCRIPTION_MPAMBA_NUMBER,
  fetchMySubscription,
  submitSubscription,
  uploadProofScreenshot,
  type SubscriptionMethod,
  type SubscriptionPayment,
} from '../lib/subscription';

interface SubscriptionSectionProps {
  subscription: SubscriptionPayment | null;
  onRefresh: (updated: SubscriptionPayment | null) => void;
}

function PaymentMethodCard({
  label,
  number,
  accent,
}: {
  label: string;
  number: string;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-center gap-2">
        <Phone className={`w-4 h-4 ${accent}`} />
        <p className="text-sm font-bold text-gray-900">{label}</p>
      </div>
      <p className="mt-2 text-lg font-bold tracking-wide text-gray-900">{number}</p>
      <p className="text-xs text-gray-500 mt-1">Account name: {SUBSCRIPTION_ACCOUNT_NAME}</p>
    </div>
  );
}

export default function SubscriptionSection({ subscription, onRefresh }: SubscriptionSectionProps) {
  const [method, setMethod] = useState<SubscriptionMethod>('airtel');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const status = subscription?.status || null;

  async function handleSubmit() {
    if (!file) {
      setError('Please attach a screenshot of your payment confirmation.');
      return;
    }
    setSaving(true);
    setError('');
    setSuccess('');
    const upload = await uploadProofScreenshot(file);
    if (!upload.path) {
      setError(upload.error || 'The screenshot could not be uploaded.');
      setSaving(false);
      return;
    }
    const result = await submitSubscription(method, upload.path);
    if (result.error) {
      setError(result.error);
      setSaving(false);
      return;
    }
    const updated = await fetchMySubscription();
    onRefresh(updated);
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setSuccess('Proof submitted. The administrator will review it shortly.');
    setSaving(false);
  }

  const isApproved = status === 'approved' && subscription?.access_until && new Date(subscription.access_until) > new Date();

  return (
    <section className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-blue-600" />
        <div>
          <h2 className="text-xl font-bold text-gray-900">Semester subscription</h2>
          <p className="text-sm text-gray-500 mt-1">
            Keep full access to every paper on SANGAWIDE after 1 January 2027.
          </p>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {isApproved && (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-green-200 bg-green-50">
            <BadgeCheck className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-green-800">Subscription active</p>
              <p className="text-sm text-green-700 mt-1">
                Thank you for subscribing. You have full access to every resource until{' '}
                {subscription?.access_until ? new Date(subscription.access_until).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                {' '}({SUBSCRIPTION_ACCESS_MONTHS} months from approval). We will ask you to subscribe again after that date.
              </p>
            </div>
          </div>
        )}

        {status === 'pending' && (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50">
            <Clock3 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-800">Proof under review</p>
              <p className="text-sm text-amber-700 mt-1">
                Your payment proof was received on{' '}
                {subscription?.created_at ? new Date(subscription.created_at).toLocaleDateString() : ''} and is
                waiting for the administrator to verify it.
              </p>
            </div>
          </div>
        )}

        {status === 'rejected' && (
          <div className="flex items-start gap-3 p-4 rounded-xl border border-red-200 bg-red-50">
            <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-800">Proof rejected — please resubmit</p>
              <p className="text-sm text-red-700 mt-1">
                Reason: {subscription?.rejection_reason || 'No reason was provided.'}
              </p>
              <p className="text-sm text-red-700 mt-1">Attach a corrected screenshot below and submit again.</p>
            </div>
          </div>
        )}

        {status !== 'approved' || !isApproved ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PaymentMethodCard label="Airtel Money" number={SUBSCRIPTION_AIRTEL_NUMBER} accent="text-red-600" />
              <PaymentMethodCard label="TNM Mpamba" number={SUBSCRIPTION_MPAMBA_NUMBER} accent="text-orange-500" />
            </div>

            <ol className="text-sm text-gray-600 list-decimal list-inside space-y-1">
              <li>Send <span className="font-semibold text-gray-900">{SUBSCRIPTION_AMOUNT_MWK} MWK</span> to the number above using Airtel Money or TNM Mpamba.</li>
              <li>Take a screenshot of the confirmation message.</li>
              <li>Attach the screenshot and submit it below. The administrator will verify it.</li>
            </ol>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Payment method</label>
                <div className="flex gap-2">
                  {(['airtel', 'mpamba'] as SubscriptionMethod[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setMethod(option)}
                      aria-pressed={method === option}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                        method === option
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-gray-200 text-gray-600 hover:border-blue-300'
                      }`}
                    >
                      {option === 'airtel' ? 'Airtel Money' : 'TNM Mpamba'}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Payment screenshot</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => setFile(event.target.files?.[0] || null)}
                  className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700 file:font-semibold hover:file:bg-blue-100 file:cursor-pointer"
                />
              </div>
            </div>

            {error && <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</p>}
            {success && <p className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm">{success}</p>}

            <button
              onClick={() => void handleSubmit()}
              disabled={saving}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : status === 'rejected' ? <Upload className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
              {saving ? 'Submitting…' : status === 'rejected' ? 'Resubmit proof' : 'Submit proof of payment'}
            </button>
          </>
        ) : null}
      </div>
    </section>
  );
}
