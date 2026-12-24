import React from 'react';

interface Props {
  instanceId: string;
  children: React.ReactNode;
  isEditing?: boolean;
}

export const MultiTableLayout: React.FC<Props> = ({ children }) => {
  return (
    <div className="flex flex-wrap gap-6 w-full animate-in">
      {React.Children.map(children, (child, idx) => (
        <div key={idx} className="flex-1 min-w-[300px]">
          {child}
        </div>
      ))}
    </div>
  );
};
