import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { socket, connectSocket, disconnectSocket } from '../socket/socketClient';
import { 
  socketTaskCreated, 
  socketTaskUpdated, 
  socketTaskDeleted, 
  socketTaskMoved 
} from '../redux/slices/taskSlice';

export const useSocket = (boardId) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!user || !boardId) return;

    connectSocket();

    // Join room
    socket.emit('join-board', { boardId, user: { _id: user._id, name: user.name } });

    // Event Listeners
    socket.on('task-created', (task) => {
      dispatch(socketTaskCreated(task));
    });

    socket.on('task-updated', (task) => {
      dispatch(socketTaskUpdated(task));
    });

    socket.on('task-deleted', (taskId) => {
      dispatch(socketTaskDeleted(taskId));
    });

    socket.on('task-moved', (task) => {
      dispatch(socketTaskMoved(task));
    });

    return () => {
      socket.emit('leave-board', { boardId, userId: user._id });
      socket.off('task-created');
      socket.off('task-updated');
      socket.off('task-deleted');
      socket.off('task-moved');
      // We don't necessarily disconnect entirely here if they might navigate to another board,
      // but leaving the room is important.
    };
  }, [boardId, user, dispatch]);

  const emitTaskCreated = useCallback((task) => {
    socket.emit('task-created', { boardId, task });
  }, [boardId]);

  const emitTaskUpdated = useCallback((task) => {
    socket.emit('task-updated', { boardId, task });
  }, [boardId]);

  const emitTaskDeleted = useCallback((taskId) => {
    socket.emit('task-deleted', { boardId, taskId });
  }, [boardId]);

  const emitTaskMoved = useCallback((task) => {
    socket.emit('task-moved', { boardId, task });
  }, [boardId]);

  return {
    emitTaskCreated,
    emitTaskUpdated,
    emitTaskDeleted,
    emitTaskMoved,
  };
};
