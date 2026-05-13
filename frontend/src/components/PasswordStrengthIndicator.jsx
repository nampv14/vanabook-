import { Check, X } from 'lucide-react';

/**
 * Password Strength Indicator Component
 * Shows real-time feedback on password requirements:
 * - Ít nhất 8 ký tự
 * - Có ít nhất 1 chữ hoa
 * - Có ít nhất 1 số
 * - Có ít nhất 1 ký tự đặc biệt
 */
export default function PasswordStrengthIndicator({ password }) {
  if (!password) return null;

  // Check requirements
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
  };

  const meetsAllRequirements = Object.values(requirements).every(v => v);
  
  const getStrengthColor = () => {
    const metCount = Object.values(requirements).filter(v => v).length;
    if (metCount === 4) return 'text-green-600';
    if (metCount >= 2) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className={`mt-2 p-3 rounded-lg bg-slate-50 border border-slate-200 ${meetsAllRequirements ? 'border-green-200 bg-green-50' : ''}`}>
      <p className={`text-xs font-semibold mb-2 ${getStrengthColor()}`}>
        Độ mạnh mẽ của mật khẩu
      </p>
      
      <div className="space-y-1.5">
        <RequirementItem 
          met={requirements.length}
          text="Ít nhất 8 ký tự"
        />
        <RequirementItem 
          met={requirements.uppercase}
          text="Có ít nhất 1 chữ hoa (A-Z)"
        />
        <RequirementItem 
          met={requirements.number}
          text="Có ít nhất 1 số (0-9)"
        />
        <RequirementItem 
          met={requirements.special}
          text="Có ít nhất 1 ký tự đặc biệt (!@#$...)"
        />
      </div>
    </div>
  );
}

function RequirementItem({ met, text }) {
  return (
    <div className="flex items-center gap-2">
      {met ? (
        <Check size={14} className="text-green-600 shrink-0" />
      ) : (
        <X size={14} className="text-slate-400 shrink-0" />
      )}
      <span className={`text-xs ${met ? 'text-green-700' : 'text-slate-600'}`}>
        {text}
      </span>
    </div>
  );
}
