import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { createTask, updateTask } from '../../redux/slices/taskSlice';
import { useSocket } from '../../hooks/useSocket';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, AlignLeft, Flag, Tag, Users } from 'lucide-react';
import { cn } from '../../utils/cn';

const TaskModal = ({ isOpen, onClose, task, boardId, members }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const dispatch = useDispatch();
  const { emitTaskCreated, emitTaskUpdated } = useSocket(boardId);
  const { isLoading } = useSelector(state => state.tasks);

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        assignedTo: task.assignedTo?.map(u => u._id) || []
      });
    } else {
      reset({
        title: '',
        description: '',
        priority: 'Medium',
        status: 'Todo',
        dueDate: '',
        assignedTo: []
      });
    }
  }, [task, reset]);

  const onSubmit = async (data) => {
    // If no specific position is provided for a new task, we'll let the backend default to 0
    // or you can implement logic to find the max position in that status.
    if (task) {
      // Update existing task
      dispatch(updateTask({ id: task._id, data }))
        .unwrap()
        .then((updatedTask) => {
          emitTaskUpdated(updatedTask);
          onClose();
        });
    } else {
      // Create new task
      const payload = { ...data, boardId };
      dispatch(createTask(payload))
        .unwrap()
        .then((newTask) => {
          emitTaskCreated(newTask);
          onClose();
        });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl relative z-10 max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-800">
            {task ? 'Edit Task' : 'Create New Task'}
          </h3>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition bg-gray-50 hover:bg-gray-100 p-2 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          {/* Title Section */}
          <div>
            <label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
              <Tag size={16} className="mr-2 text-brand-blue" />
              Task Title
            </label>
            <input
              type="text"
              {...register('title', { required: 'Title is required' })}
              className={cn(
                "w-full px-4 py-3 rounded-xl border bg-gray-50 focus:bg-white transition-all outline-none text-lg font-medium",
                errors.title ? "border-red-500 focus:ring-1 focus:ring-red-500" : "border-gray-200 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              )}
              placeholder="What needs to be done?"
            />
            {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Status Section */}
            <div>
              <label className="text-sm font-semibold text-gray-700 mb-2 block">Status</label>
              <select
                {...register('status')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all appearance-none"
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Review">Review</option>
                <option value="Done">Done</option>
              </select>
            </div>

            {/* Priority Section */}
            <div>
              <label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
                <Flag size={16} className="mr-2 text-orange-500" />
                Priority
              </label>
              <select
                {...register('priority')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all appearance-none"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            {/* Due Date Section */}
            <div>
              <label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
                <Calendar size={16} className="mr-2 text-brand-purple" />
                Due Date
              </label>
              <input
                type="date"
                {...register('dueDate')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all"
              />
            </div>
            
            {/* Assignee Section */}
            <div>
              <label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
                <Users size={16} className="mr-2 text-green-500" />
                Assign To
              </label>
              <select
                multiple
                {...register('assignedTo')}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all h-24"
              >
                {members?.map(member => (
                  <option key={member._id} value={member._id}>{member.name}</option>
                ))}
              </select>
              <p className="text-xs text-gray-400 mt-1">Hold Ctrl/Cmd to select multiple</p>
            </div>
          </div>

          {/* Description Section */}
          <div>
            <label className="text-sm font-semibold text-gray-700 flex items-center mb-2">
              <AlignLeft size={16} className="mr-2 text-gray-500" />
              Description
            </label>
            <textarea
              {...register('description')}
              rows="4"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all resize-none"
              placeholder="Add more detailed description here..."
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2.5 bg-brand-dark text-white rounded-xl shadow-md hover:bg-gray-800 transition font-medium flex items-center"
            >
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default TaskModal;
