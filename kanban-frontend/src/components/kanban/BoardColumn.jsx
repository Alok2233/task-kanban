import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { cn } from '../../utils/cn';

const BoardColumn = ({ status, tasks, onTaskClick }) => {
  // Column colors based on status
  const getHeaderColor = () => {
    switch (status) {
      case 'Todo': return 'border-gray-300 text-gray-700';
      case 'In Progress': return 'border-blue-400 text-blue-700';
      case 'Review': return 'border-purple-400 text-purple-700';
      case 'Done': return 'border-green-400 text-green-700';
      default: return 'border-gray-200 text-gray-700';
    }
  };

  const getDotColor = () => {
    switch (status) {
      case 'Todo': return 'bg-gray-400';
      case 'In Progress': return 'bg-blue-400';
      case 'Review': return 'bg-purple-400';
      case 'Done': return 'bg-green-400';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="w-80 flex-shrink-0 flex flex-col h-full max-h-full bg-gray-50/50 rounded-2xl">
      {/* Column Header */}
      <div className={cn("p-4 mb-2 border-b-2", getHeaderColor())}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className={cn("w-2.5 h-2.5 rounded-full", getDotColor())}></span>
            <h3 className="font-semibold text-sm uppercase tracking-wider">{status}</h3>
          </div>
          <span className="bg-white px-2 py-0.5 rounded-full text-xs font-medium text-gray-500 shadow-sm">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Droppable Area */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={cn(
              "flex-1 overflow-y-auto px-2 pb-4 space-y-3 min-h-[150px] rounded-b-2xl transition-colors duration-200 kanban-scroll",
              snapshot.isDraggingOver ? "bg-brand-blue/5" : ""
            )}
          >
            {tasks.map((task, index) => (
              <TaskCard
                key={task._id}
                task={task}
                index={index}
                onClick={() => onTaskClick(task)}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};

export default BoardColumn;
