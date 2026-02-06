'use client';

import { useEffect, useState, useTransition } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { getTasks, addTask, toggleTask, deleteTask, Task } from '@/app/actions/tasks';
import { Plus, Trash2, CheckCircle, Circle, LogOut, Loader2 } from 'lucide-react';

export default function Dashboard() {
    const { user, loading: authLoading, signOut } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [newTitle, setNewTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [isPending, startTransition] = useTransition();

    // Redirect if not authenticated
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/');
        }
    }, [user, authLoading, router]);

    // Initial fetch
    useEffect(() => {
        if (user) {
            fetchTasks();
        }
    }, [user]);

    const fetchTasks = async () => {
        if (user) {
            const data = await getTasks();
            setTasks(data);
        }
    };

    const handleAddTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newTitle.trim()) return;

        startTransition(async () => {
            await addTask(newTitle, newDesc);
            setNewTitle('');
            setNewDesc('');
            setIsAdding(false);
            fetchTasks();
        });
    };

    const handleToggle = async (taskId: number, completed: boolean) => {
        startTransition(async () => {
            await toggleTask(taskId, !completed);
            fetchTasks();
        });
    };

    const handleDelete = async (taskId: number) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        startTransition(async () => {
            await deleteTask(taskId);
            fetchTasks();
        });
    };

    if (authLoading || !user) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-900">
                <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 pb-20">
            {/* Header */}
            <nav className="sticky top-0 z-10 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
                <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
                        TaskFlow Dashboard
                    </h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-slate-400 hidden sm:inline">{user.email}</span>
                        <button
                            onClick={() => signOut()}
                            className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-red-400"
                            title="Sign Out"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </nav>

            <main className="max-w-4xl mx-auto px-4 pt-10">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-bold">Your Tasks</h2>
                        <p className="text-slate-400">You have {tasks.length} tasks recorded.</p>
                    </div>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg shadow-blue-900/20 transition-all active:scale-95"
                    >
                        {isAdding ? 'Cancel' : <><Plus className="w-4 h-4" /> Add Task</>}
                    </button>
                </div>

                {/* Add Task Form */}
                {isAdding && (
                    <div className="mb-10 p-6 bg-slate-800 rounded-xl border border-slate-700 animate-in fade-in slide-in-from-top-4 duration-300">
                        <form onSubmit={handleAddTask} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                                <input
                                    autoFocus
                                    type="text"
                                    value={newTitle}
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                                    placeholder="What needs to be done?"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-300 mb-1">Description (Optional)</label>
                                <textarea
                                    value={newDesc}
                                    onChange={(e) => setNewDesc(e.target.value)}
                                    className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all h-24 resize-none"
                                    placeholder="More details..."
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isPending}
                                className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold rounded-lg"
                            >
                                {isPending ? 'Adding...' : 'Create Task'}
                            </button>
                        </form>
                    </div>
                )}

                {/* Tasks List */}
                <div className="grid gap-4">
                    {tasks.length === 0 && !isAdding ? (
                        <div className="text-center py-20 bg-slate-800/50 rounded-2xl border border-dashed border-slate-700">
                            <p className="text-slate-500">No tasks found. Click "Add Task" to begin.</p>
                        </div>
                    ) : (
                        tasks.map((task) => (
                            <div
                                key={task.id}
                                className={`group flex items-start gap-4 p-4 bg-slate-800 border rounded-xl transition-all ${task.completed ? 'opacity-60 border-slate-800' : 'border-slate-700 hover:border-slate-600'
                                    }`}
                            >
                                <button
                                    onClick={() => handleToggle(task.id, task.completed)}
                                    className="mt-1 text-slate-400 hover:text-blue-400 transition-colors"
                                >
                                    {task.completed ? (
                                        <CheckCircle className="w-6 h-6 text-green-500" />
                                    ) : (
                                        <Circle className="w-6 h-6" />
                                    )}
                                </button>
                                <div className="flex-1 min-w-0">
                                    <h3 className={`font-semibold text-lg truncate ${task.completed ? 'line-through text-slate-500' : ''}`}>
                                        {task.title}
                                    </h3>
                                    {task.description && (
                                        <p className={`text-sm mt-1 whitespace-pre-wrap ${task.completed ? 'line-through text-slate-600' : 'text-slate-400'}`}>
                                            {task.description}
                                        </p>
                                    )}
                                    <p className="text-[10px] text-slate-600 mt-2">
                                        {new Date(task.created_at).toLocaleString()}
                                    </p>
                                </div>
                                <button
                                    onClick={() => handleDelete(task.id)}
                                    className="mt-1 p-2 text-slate-500 hover:text-red-400 lg:opacity-0 group-hover:opacity-100 transition-all rounded-lg hover:bg-slate-700"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </main>
        </div>
    );
}
