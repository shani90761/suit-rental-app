import { AlertTriangle } from 'lucide-react';

const EmptyState = ({ 
  icon: Icon = AlertTriangle,
  title = 'אין נתונים',
  description,
  action
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <Icon size={32} className="text-secondary" />
      </div>
      <h3 className="text-lg font-medium text-primary-dark mb-1">{title}</h3>
      {description && (
        <p className="text-secondary text-sm max-w-sm">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default EmptyState;
