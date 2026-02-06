'use server';

import { query } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { getAuthenticatedAppForUser } from '@/lib/firebase/serverApp';

export interface Task {
    id: number;
    title: string;
    description: string | null;
    completed: boolean;
    user_id: string;
    created_at: Date;
}

export async function getTasks() {
    try {
        const { currentUser } = await getAuthenticatedAppForUser();
        if (!currentUser) return [];

        const res = await query(
            'SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC',
            [currentUser.uid]
        );
        return res.rows as Task[];
    } catch (error) {
        console.error('Failed to fetch tasks:', error);
        return [];
    }
}

export async function addTask(title: string, description: string) {
    try {
        const { currentUser } = await getAuthenticatedAppForUser();
        if (!currentUser) throw new Error('Unauthorized');

        await query(
            'INSERT INTO tasks (title, description, user_id) VALUES ($1, $2, $3)',
            [title, description, currentUser.uid]
        );
        revalidatePath('/dashboard');
    } catch (error) {
        console.error('Failed to add task:', error);
        throw new Error('Failed to create task');
    }
}

export async function toggleTask(taskId: number, completed: boolean) {
    try {
        const { currentUser } = await getAuthenticatedAppForUser();
        if (!currentUser) throw new Error('Unauthorized');

        await query(
            'UPDATE tasks SET completed = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND user_id = $3',
            [completed, taskId, currentUser.uid]
        );
        revalidatePath('/dashboard');
    } catch (error) {
        console.error('Failed to toggle task:', error);
        throw new Error('Failed to update task');
    }
}

export async function deleteTask(taskId: number) {
    try {
        const { currentUser } = await getAuthenticatedAppForUser();
        if (!currentUser) throw new Error('Unauthorized');

        await query('DELETE FROM tasks WHERE id = $1 AND user_id = $2', [taskId, currentUser.uid]);
        revalidatePath('/dashboard');
    } catch (error) {
        console.error('Failed to delete task:', error);
        throw new Error('Failed to delete task');
    }
}
