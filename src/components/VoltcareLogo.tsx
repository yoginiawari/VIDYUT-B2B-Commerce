/**
 * VoltCare branded logo component matching the official logo design.
 * Displays "VOLTCARE" with colored V (red), C (gold), E (blue) letters
 * and "ELECTRICAL SOLUTIONS" tagline underneath.
 * 
 * @param size - 'sm' | 'md' | 'lg' controls the overall scale
 * @param showTagline - whether to display "ELECTRICAL SOLUTIONS" below
 */
interface VoltcareLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { heading: 'text-lg sm:text-xl', tagline: 'text-[7px] sm:text-[8px]', tracking: 'tracking-[0.15em]' },
  md: { heading: 'text-xl sm:text-2xl', tagline: 'text-[8px] sm:text-[10px]', tracking: 'tracking-[0.2em]' },
  lg: { heading: 'text-2xl sm:text-3xl', tagline: 'text-[10px] sm:text-xs', tracking: 'tracking-[0.25em]' },
};

const VoltcareLogo = ({ size = 'md', showTagline = true, className = '' }: VoltcareLogoProps) => {
  const s = sizeMap[size];

  return (
    <div className={`flex flex-col items-start ${className}`}>
      <span className={`font-heading ${s.heading} font-bold tracking-tight leading-none`}>
        <span className="text-voltcare-red">V</span>
        <span className="text-foreground">OLT</span>
        <span className="text-voltcare-gold">C</span>
        <span className="text-foreground">AR</span>
        <span className="text-voltcare-blue">E</span>
      </span>
      {showTagline && (
        <span className={`font-heading ${s.tagline} ${s.tracking} text-muted-foreground font-medium uppercase leading-none mt-0.5`}>
          Electrical Solutions
        </span>
      )}
    </div>
  );
};

export default VoltcareLogo;
