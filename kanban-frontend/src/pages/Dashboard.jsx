import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchBoards, createBoard } from '../redux/slices/boardSlice';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Loader2, Layout as LayoutIcon, X } from 'lucide-react';
import { cn } from '../utils/cn';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { items: boards, isLoading } = useSelector((state) => state.boards);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');

  useEffect(() => {
    dispatch(fetchBoards());
  }, [dispatch]);

  const handleCreateBoard = (e) => {
    e.preventDefault();
    if (newBoardTitle.trim()) {
      dispatch(createBoard(newBoardTitle));
      setNewBoardTitle('');
      setIsModalOpen(false);
    }
  };

  const filteredBoards = boards.filter(board => 
    board.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Boards</h1>
          <p className="text-gray-500 text-sm mt-1">Manage and collaborate on your projects.</p>
        </div>
        
        <div className="flex w-full sm:w-auto items-center space-x-3">
          <div className="relative flex-1 sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search size={18} />
            </div>
            <input
              type="text"
              placeholder="Search boards..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 bg-white shadow-sm focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition-all"
            />
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex-shrink-0 flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-500 to-brand-blue text-white px-4 py-2 rounded-xl shadow-md hover:shadow-lg transform transition hover:-translate-y-0.5"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">New Board</span>
          </button>
        </div>
      </div>

      {isLoading && boards.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-brand-blue" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBoards.map((board, index) => (
            <motion.div
              key={board._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Link to={`/board/${board._id}`} className="block h-full group">
                <div className="glass-card h-40 p-6 flex flex-col justify-between hover:border-brand-blue/30 hover:shadow-lg group-hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-brand-blue/5 to-transparent rounded-bl-full transition-transform group-hover:scale-110"></div>
                  
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 line-clamp-1">{board.title}</h3>
                    <p className="text-sm text-gray-500 mt-1 flex items-center space-x-1">
                      <LayoutIcon size={14} />
                      <span>{board.members.length} member{board.members.length !== 1 ? 's' : ''}</span>
                    </p>
                  </div>
                  
                  <div className="flex -space-x-2 overflow-hidden mt-4">
                    {board.members.slice(0, 3).map((member, i) => (
                      <div 
                        key={member._id || i} 
                        className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gradient-to-tr from-brand-blue to-brand-purple flex items-center justify-center text-white text-xs font-medium shadow-sm"
                        title={member.name}
                      >
                        {member.name?.charAt(0).toUpperCase()}
                      </div>
                    ))}
                    {board.members.length > 3 && (
                      <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-medium border border-gray-200">
                        +{board.members.length - 3}
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
          
          {filteredBoards.length === 0 && searchTerm && (
            <div className="col-span-full py-12 text-center text-gray-500">
              No boards found matching "{searchTerm}"
            </div>
          )}
          
          {filteredBoards.length === 0 && !searchTerm && !isLoading && (
            <div className="col-span-full py-12 flex flex-col items-center justify-center glass-card border-dashed border-2">
              <div className="w-16 h-16 bg-blue-50 text-brand-blue rounded-full flex items-center justify-center mb-4">
                <LayoutIcon size={32} />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">No boards yet</h3>
              <p className="text-gray-500 mb-4 text-center max-w-sm">Create your first board to start tracking tasks and collaborating with your team.</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-brand-dark text-white px-5 py-2 rounded-xl shadow-sm hover:bg-gray-800 transition"
              >
                Create a Board
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Board Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-gray-800/40 backdrop-blur-sm"
              onClick={() => setIsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md relative z-10 overflow-hidden border border-gray-100"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-800">Create New Board</h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition"
                >
                  <X size={20} />
                </button>
              </div>
              
              <form onSubmit={handleCreateBoard} className="p-6">
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Board Title</label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={newBoardTitle}
                    onChange={(e) => setNewBoardTitle(e.target.value)}
                    placeholder="e.g. Marketing Campaign, Website Redesign..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-brand-blue focus:ring-1 focus:ring-brand-blue outline-none transition shadow-sm"
                  />
                </div>
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl transition font-medium"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newBoardTitle.trim()}
                    className="px-4 py-2 bg-brand-blue text-white rounded-xl shadow hover:bg-blue-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Create Board
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Dashboard;
