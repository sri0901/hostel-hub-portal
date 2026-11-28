import { Apartment as ApartmentIcon } from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  tone?: 'light' | 'dark';
  compact?: boolean;
  className?: string;
}

const BrandLogo = ({ tone = 'dark', compact = false, className = '' }: BrandLogoProps) => (
  <Link
    className={`brand-logo brand-logo--${tone}${compact ? ' brand-logo--compact' : ''}${className ? ` ${className}` : ''}`}
    to="/"
    aria-label="Hostel Hub home"
  >
    <span className="brand-logo__mark"><ApartmentIcon /></span>
    {!compact && (
      <span className="brand-logo__wordmark">hostel<span className="brand-logo__accent">hub</span></span>
    )}
  </Link>
);

export default BrandLogo;
