import { AlertCircle, Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 rounded-full bg-dark-100 p-4 dark:bg-dark-800">
        <Icon className="h-8 w-8 text-dark-400" />
      </div>
      <h3 className="mb-2 text-lg font-semibold text-dark-900 dark:text-dark-100">{title}</h3>
      {description && (
        <p className="mb-6 max-w-sm text-sm text-dark-500 dark:text-dark-400">{description}</p>
      )}
      {action}
    </div>
  );
}

export function ErrorState({ message = 'Something went wrong', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-4 rounded-full bg-red-100 p-4 dark:bg-red-900/30">
        <AlertCircle className="h-8 w-8 text-red-500" />
      </div>
      <h3 className="mb-2 text-lg font-semibold">Error</h3>
      <p className="mb-6 text-sm text-dark-500">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary">
          Try Again
        </button>
      )}
    </div>
  );
}
