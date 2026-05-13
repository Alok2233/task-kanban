import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoardById, clearActiveBoard } from '../redux/slices/boardSlice';
import { fetchTasks, moveTask, optimisticMoveTask } from '../redux/slices/taskSlice';
import { useSocket } from '../hooks/useSocket';
import { DragDropContext } from '@hello-pangea/dnd';
import BoardColumn from '../components/kanban/BoardColumn';
import TaskModal from '../components/kanban/TaskModal';
import { Loader2, Filter, Users, Plus } from 'lucide-react';
import { cn } from '../utils/cn';

const COLUMNS = ['Todo', 'In Progress', 'Review', 'Done'];

const BoardDetails = () => {
  const { id: boardId } = useParams();
  const dispatch = useDispatch();
  const { activeBoard, isLoading: isBoardLoading } = useSelector((state) => state.boards);
  const { items: tasks, isLoading: isTasksLoading } = useSelector((state) => state.tasks);
  const { emitTaskMoved } = useSocket(boardId);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filterPriority, setFilterPriority] = useState('All');

  useEffect(() => {
    dispatch(fetchBoardById(boardId));
    dispatch(fetchTasks(boardId));
    
    return () => {
      dispatch(clearActiveBoard());
    };
  }, [boardId, dispatch]);

  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const task = tasks.find(t => t._id === draggableId);
    if (!task) return;

    const newStatus = destination.droppableId;
    
    // Calculate new position using a simple middle-point logic or just assigning indices.
    // For simplicity, we just use the index as position since the backend sorts by it.
    // In a real robust app, you'd use LexoRank or similar.
    const newPosition = destination.index;

    // Optimistic UI update
    dispatch(optimisticMoveTask({ id: draggableId, status: newStatus, position: newPosition }));
    
    // API request
    dispatch(moveTask({ id: draggableId, status: newStatus, position: newPosition }))
      .unwrap()
      .then((updatedTask) => {
        // Emit via socket
        emitTaskMoved(updatedTask);
      })
      .catch((err) => {
        // Handle error (ideally revert optimistic update)
        dispatch(fetchTasks(boardId));
      });
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setIsTaskModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };

  const filteredTasks = useMemo(() => {
    if (filterPriority === 'All') return tasks;
    return tasks.filter(t => t.priority === filterPriority);
  }, [tasks, filterPriority]);

  if (isBoardLoading || (!activeBoard && isTasksLoading)) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-brand-purple" />
      </div>
    );
  }

  if (!activeBoard) {
    return <div className="p-8 text-center text-gray-500">Board not found</div>;
  }

  return (
    <div className="h-full flex flex-col pt-6 px-6 lg:px-10 pb-2">
      {/* Board Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{activeBoard.title}</h1>
          <div className="flex items-center space-x-4 mt-2">
            <div className="flex -space-x-2">
              {activeBoard.members.map((member) => (
                <div 
                  key={member._id} 
                  className="w-8 h-8 rounded-full border-2 border-white bg-gradient-to-br from-brand-blue to-purple-500 flex items-center justify-center text-white text-xs font-bold"
                  title={member.name}
                >
                  {member.name.charAt(0).toUpperCase()}
                </div>
              ))}
            </div>
            <button className="text-sm text-gray-500 hover:text-brand-blue flex items-center">
              <Users size={16} className="mr-1" /> Invite
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-white shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-blue text-sm text-gray-700 appearance-none"
            >
              <option value="All">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
          <button
            onClick={openCreateModal}
            className="flex items-center space-x-2 bg-gradient-to-r from-brand-purple to-brand-blue text-white px-4 py-2 rounded-xl shadow-md hover:shadow-lg transition-all"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Add Task</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Area */}
      <div className="flex-1 overflow-x-auto kanban-scroll pb-4 -mx-6 px-6 lg:-mx-10 lg:px-10">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="flex space-x-6 h-full items-start min-w-max">
            {COLUMNS.map((status) => (
              <BoardColumn
                key={status}
                status={status}
                tasks={filteredTasks.filter((t) => t.status === status)}
                onTaskClick={openEditModal}
              />
            ))}
          </div>
        </DragDropContext>
      </div>

      {/* Modals */}
      {isTaskModalOpen && (
        <TaskModal
          isOpen={isTaskModalOpen}
          onClose={() => setIsTaskModalOpen(false)}
          task={editingTask}
          boardId={boardId}
          members={activeBoard.members}
        />
      )}
    </div>
  );
};

export default BoardDetails;
