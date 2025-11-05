
'use client';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'accent';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  onClick,
  type = 'button',
  className = ''
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center font-medium rounded-lg transition-all whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105';
  
  const variantClasses = {
    primary: 'bg-[#0F3D6D] hover:bg-[#12467E] text-white shadow-md hover:shadow-lg',
    secondary: 'bg-[#111827] hover:bg-[#0F172A] text-white shadow-md hover:shadow-lg',
    outline: 'border border-[#E5E7EB] hover:bg-[#F8FAFC] text-[#111827] hover:border-[#0F3D6D] hover:text-[#0F3D6D]',
    danger: 'bg-[#E0202A] hover:bg-[#F12F3A] text-white shadow-md hover:shadow-lg',
    accent: 'bg-[#E0202A] hover:bg-[#F12F3A] text-white shadow-md hover:shadow-lg'
  };
  
  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      type={type}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && (
        <i className="ri-loader-4-line animate-spin mr-2"></i>
      )}
      {children}
    </button>
  );
}

export default Button;
