import React, { useState, useMemo } from 'react';
import { ChevronRight, ChevronDown, Check, Minus } from 'lucide-react';
import { GeographyNode } from '../../types';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  data: GeographyNode[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  className?: string;
}

export const GeographySelector: React.FC<Props> = ({ data, selectedIds, onChange, className }) => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(['all-zone']));

  const allNodesMap = useMemo(() => {
    const map = new Map<string, GeographyNode>();
    const traverse = (nodes: GeographyNode[]) => {
      nodes.forEach(node => {
        map.set(node.id, node);
        if (node.children) traverse(node.children);
      });
    };
    traverse(data);
    return map;
  }, [data]);

  const getChildIds = (node: GeographyNode): string[] => {
    const ids: string[] = [node.id];
    if (node.children) {
      node.children.forEach(child => {
        ids.push(...getChildIds(child));
      });
    }
    return ids;
  };

  const getParentId = (nodeId: string): string | undefined => {
    return allNodesMap.get(nodeId)?.parentId;
  };

  const toggleNode = (node: GeographyNode) => {
    const childIds = getChildIds(node);
    const isSelected = selectedIds.includes(node.id);
    
    let newSelected: string[];
    if (isSelected) {
      newSelected = selectedIds.filter(id => !childIds.includes(id));
    } else {
      const uniqueNew = new Set([...selectedIds, ...childIds]);
      newSelected = Array.from(uniqueNew);
    }
    onChange(newSelected);
  };

  const getNodeState = (node: GeographyNode): 'checked' | 'partial' | 'unchecked' => {
    const childIds = getChildIds(node);
    const selectedChildren = childIds.filter(id => selectedIds.includes(id));
    
    if (selectedChildren.length === 0) return 'unchecked';
    if (selectedChildren.length === childIds.length) return 'checked';
    return 'partial';
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSet = new Set(expandedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedIds(newSet);
  };

  const renderNode = (node: GeographyNode, level: number = 0) => {
    const isExpanded = expandedIds.has(node.id);
    const nodeState = getNodeState(node);
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node.id} className="select-none">
        <div 
          className={cn(
            "flex items-center py-1.5 px-2 hover:bg-slate-50 cursor-pointer rounded-md transition-colors group",
            level > 0 && "ml-4"
          )}
          onClick={() => toggleNode(node)}
        >
          <div className="flex items-center w-6 h-6 justify-center">
            {hasChildren ? (
              <button 
                onClick={(e) => toggleExpand(node.id, e)}
                className="p-1 hover:bg-slate-200 rounded text-slate-500"
              >
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : null}
          </div>
          
          <div className={cn(
            "w-4 h-4 rounded border flex items-center justify-center mr-3 transition-all",
            nodeState === 'checked' ? "bg-indigo-600 border-indigo-600 text-white" : 
            nodeState === 'partial' ? "bg-indigo-100 border-indigo-600 text-indigo-600" : 
            "border-slate-300 bg-white group-hover:border-slate-400"
          )}>
            {nodeState === 'checked' && <Check size={10} strokeWidth={4} />}
            {nodeState === 'partial' && <Minus size={10} strokeWidth={4} />}
          </div>

          <span className={cn(
            "text-sm font-medium",
            nodeState !== 'unchecked' ? "text-slate-900" : "text-slate-600"
          )}>
            {node.name}
          </span>
          
          <span className="ml-2 text-[10px] uppercase tracking-wider text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
            {node.type}
          </span>
        </div>

        {hasChildren && isExpanded && (
          <div className="border-l border-slate-100 ml-5">
            {node.children!.map(child => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className={cn("bg-white border border-slate-200 rounded-lg p-2 max-h-[400px] overflow-y-auto custom-scrollbar", className)}>
      {data.map(node => renderNode(node))}
    </div>
  );
};
