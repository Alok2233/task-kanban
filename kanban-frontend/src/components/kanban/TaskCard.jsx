import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Clock, MessageSquare, Paperclip } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '../../utils/cn';

const TaskCard = ({ task, index, onClick }) => {
  const getPriorityColors = (priority) => {
    switch (priority) {
      case 'Low': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'Medium': return 'bg-green-50 text-green-600 border-green-100';
      case 'High': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'Urgent': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <Draggable draggableId={task._id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={cn(
            "bg-white p-4 rounded-xl border transition-all duration-200 cursor-grab active:cursor-grabbing",
            snapshot.isDragging ? "shadow-xl border-brand-blue scale-[1.02] rotate-1 z-50" : "shadow-sm border-gray-100 hover:shadow-md hover:border-brand-blue/30"
          )}
        >
          <div className="flex justify-between items-start mb-2">
            <span className={cn("text-[10px] uppercase font-bold px-2 py-1 rounded-md border", getPriorityColors(task.priority))}>
              {task.priority}
            </span>
          </div>
          
          <h4 className="text-sm font-semibold text-gray-800 mb-2 leading-snug">
            {task.title}
          </h4>

          {task.description && (
            <p className="text-xs text-gray-500 mb-4 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center space-x-3 text-gray-400 text-xs">
              {task.dueDate && (
                <div className={cn("flex items-center space-x-1", new Date(task.dueDate) < new Date() ? "text-red-500" : "")}>
                  <Clock size={12} />
                  <span>{format(new Date(task.dueDate), 'MMM d')}</span>
                </div>
              )}
            </div>

            {task.assignedTo && task.assignedTo.length > 0 && (
              <div className="flex -space-x-1.5">
                {task.assignedTo.map((user, i) => (
                  <div 
                    key={i} 
                    className="w-6 h-6 rounded-full border-2 border-white bg-gradient-to-r from-brand-blue to-brand-purple flex items-center justify-center text-[10px] text-white font-bold"
                  >
                    {/* Assuming assignedTo is populated, if not we just show a default avatar */}
                    {typeof user === 'object' && user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default TaskCard;
