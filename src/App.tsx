/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Calendar, Clock, ListTodo, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem('daily-tasks');
    const hasSeenDefaults = localStorage.getItem('daily-tasks-initialized');
    
    if (savedTasks) {
      try {
        const parsed = JSON.parse(savedTasks);
        if (parsed.length > 0) {
          setTasks(parsed);
          return;
        }
      } catch (e) {
        console.error('Failed to parse tasks', e);
      }
    }

    // If we reach here, either there's no saved data or the list is empty.
    // We only show defaults if the user hasn't explicitly cleared them before (tracked by initialized flag)
    if (!hasSeenDefaults) {
      const defaultTasks: Task[] = [
        { id: crypto.randomUUID(), text: 'Make the bed', completed: false, createdAt: Date.now() },
        { id: crypto.randomUUID(), text: 'Eat a healthy breakfast', completed: false, createdAt: Date.now() - 1000 },
        { id: crypto.randomUUID(), text: 'Morning stretch', completed: true, createdAt: Date.now() - 2000 },
      ];
      setTasks(defaultTasks);
      localStorage.setItem('daily-tasks-initialized', 'true');
    }
  }, []);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('daily-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputValue.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const completedCount = tasks.filter(t => t.completed).length;
  const activeCount = tasks.length - completedCount;

  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      <div className="max-w-2xl mx-auto px-6 py-12 md:py-20">
        {/* Header */}
        <header className="mb-12">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-blue-600 font-semibold tracking-wide uppercase text-xs">
              <Calendar size={14} />
              <span>{today}</span>
            </div>
            <div className="text-xs font-medium text-gray-400 flex items-center gap-1">
              <Clock size={14} />
              <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Today's Focus
          </h1>
          <p className="text-gray-500 text-lg">
            You have <span className="text-blue-600 font-semibold">{activeCount}</span> tasks remaining for today.
          </p>
        </header>

        {/* Input Area */}
        <form onSubmit={addTask} className="relative mb-8 group">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="What needs to be done?"
            className="w-full bg-white border border-gray-200 rounded-2xl px-6 py-4 pr-16 text-lg shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 group-hover:shadow-md"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-600/20"
          >
            <Plus size={24} />
          </button>
        </form>

        {/* Filters & Stats */}
        <div className="flex items-center justify-between mb-6 px-2">
          <div className="flex gap-1 bg-gray-100 p-1 rounded-xl relative">
            {(['all', 'active', 'completed'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`relative px-4 py-1.5 rounded-lg text-sm font-medium transition-colors z-10 ${
                  filter === f ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {filter === f && (
                  <motion.div
                    layoutId="activeFilter"
                    className="absolute inset-0 bg-white rounded-lg shadow-sm z-[-1]"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          {tasks.length > 0 && (
            <motion.div 
              key={completedCount}
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs font-medium text-gray-400 uppercase tracking-wider"
            >
              {completedCount}/{tasks.length} Completed
            </motion.div>
          )}
        </div>

        {/* Task List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.95 }}
                  whileHover={{ scale: 1.01 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 500, 
                    damping: 30,
                    opacity: { duration: 0.2 }
                  }}
                  className={`group flex items-center gap-4 bg-white p-4 rounded-2xl border transition-all duration-500 ${
                    task.completed 
                      ? 'border-gray-100 bg-gray-50/50' 
                      : 'border-gray-200 hover:border-blue-200 hover:shadow-md'
                  }`}
                >
                  <motion.button
                    whileTap={{ scale: 0.8 }}
                    onClick={() => toggleTask(task.id)}
                    className={`shrink-0 transition-colors ${
                      task.completed ? 'text-green-500' : 'text-gray-300 hover:text-blue-500'
                    }`}
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={task.completed ? 'checked' : 'unchecked'}
                        initial={{ scale: 0.5, opacity: 0, rotate: -45 }}
                        animate={{ scale: 1, opacity: 1, rotate: 0 }}
                        exit={{ scale: 0.5, opacity: 0, rotate: 45 }}
                        transition={{ duration: 0.2 }}
                      >
                        {task.completed ? (
                          <CheckCircle2 size={24} />
                        ) : (
                          <Circle size={24} />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </motion.button>
                  
                  <div className="flex-1 relative overflow-hidden">
                    <span className={`block text-lg transition-all duration-500 ${
                      task.completed ? 'text-gray-400' : 'text-gray-700'
                    }`}>
                      {task.text}
                    </span>
                    {task.completed && (
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '100%' }}
                        className="absolute top-1/2 left-0 h-[2px] bg-gray-300 -translate-y-1/2"
                        transition={{ duration: 0.3, ease: "easeOut" }}
                      />
                    )}
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.1, color: '#EF4444' }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => deleteTask(task.id)}
                    className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 size={18} />
                  </motion.button>
                </motion.div>
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200"
              >
                <motion.div 
                  animate={{ 
                    y: [0, -10, 0],
                  }}
                  transition={{ 
                    duration: 3, 
                    repeat: Infinity, 
                    ease: "easeInOut" 
                  }}
                  className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                >
                  <ListTodo className="text-gray-300" size={32} />
                </motion.div>
                <h3 className="text-gray-900 font-semibold mb-1">No tasks found</h3>
                <p className="text-gray-500 text-sm">
                  {filter === 'all' 
                    ? "Start your day by adding a new task above." 
                    : `You have no ${filter} tasks.`}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Info */}
        {tasks.length > 0 && (
          <footer className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium uppercase tracking-widest">
            <div className="flex items-center gap-4">
              <span>Organized</span>
              <ChevronRight size={12} />
              <span>Productive</span>
            </div>
            <span>© {new Date().getFullYear()} Planner</span>
          </footer>
        )}
      </div>
    </div>
  );
}
