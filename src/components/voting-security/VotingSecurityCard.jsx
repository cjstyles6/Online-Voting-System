import { ShieldAlert } from 'lucide-react';

export function VotingSecurityCard() {
  return (
    <div className="bg-blue-50/50 backdrop-blur-sm border border-blue-100 rounded-lg p-4 flex items-start space-x-3 mb-6">
      <ShieldAlert className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
      <div>
        <h3 className="font-medium text-blue-900 text-sm">Secure Voting Session</h3>
        <p className="text-blue-700 text-xs mt-1">
          Your connection is secure. Votes cannot be changed once submitted.
          Do not close this window during the voting process.
        </p>
      </div>
    </div>
  );
}
