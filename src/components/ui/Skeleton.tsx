interface SkeletonProps {
  className?: string;
  variant?: 'text' | 'circular' | 'rectangular';
}

export const Skeleton = ({ className = '', variant = 'text' }: SkeletonProps) => {
  const variants = {
    text: 'h-4 rounded',
    circular: 'rounded-full',
    rectangular: 'rounded-lg',
  };

  return (
    <div className={`animate-pulse bg-gray-700 ${variants[variant]} ${className}`} />
  );
};

export const VideoCardSkeleton = () => (
  <div className="bg-[#1A1A1A] border border-gray-800 rounded-xl p-4 animate-pulse">
    <Skeleton className="w-full h-40 mb-4" variant="rectangular" />
    <Skeleton className="w-3/4 h-4 mb-2" />
    <Skeleton className="w-1/2 h-3" />
  </div>
);

export const TableRowSkeleton = () => (
  <tr className="border-b border-gray-800">
    <td className="py-4 px-4">
      <Skeleton className="w-20 h-14" variant="rectangular" />
    </td>
    <td className="py-4 px-4">
      <Skeleton className="w-32 h-4 mb-2" />
      <Skeleton className="w-24 h-3" />
    </td>
    <td className="py-4 px-4">
      <Skeleton className="w-20 h-4" />
    </td>
    <td className="py-4 px-4">
      <Skeleton className="w-16 h-6" variant="rectangular" />
    </td>
  </tr>
);
