import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
export function CreateYourOwnBanner({ isAtBottom, onDismiss }: { isAtBottom?: boolean; onDismiss: () => void }) {
  if (!isAtBottom) return null;

  return (
    <div className="fixed bottom-4 left-0 right-0 z-[100] px-4 flex justify-center bottom-sheet-up pointer-events-none">
      <div className="pointer-events-auto w-full max-w-sm bg-white shadow-2xl rounded-2xl p-5 flex flex-col items-center text-center border border-gray-100">

        <div className="mb-4">
          <h3 className="text-gray-900 font-bold text-[15px]">
            Impressed by this resume?
          </h3>
          <p className="text-gray-600 text-[13px] mt-1.5 leading-snug px-2">
            Build your own professional resume in minutes with zapCV. It's completely free.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full">
          <Link
            to="/"
            className="flex-1 flex items-center justify-center bg-[#4F46E5] hover:bg-[#4338CA] text-white py-2.5 rounded-lg text-sm font-semibold transition-colors"
          >
            Create Your Resume
          </Link>
          
          <button
            onClick={onDismiss}
            className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
            title="Dismiss"
          >
            <X size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}
