import { Injectable, computed } from '@angular/core';
import { Task, ImportanceLevel, UrgencyLevel } from '../models/task.model';
import { storageSignal } from '../utils/storage-signal';

const SAMPLE_TASKS: Task[] = [
  {
    id: crypto.randomUUID(),
    title: 'Préparer la présentation client',
    importance: 'A',
    urgency: 0,
    done: false,
    matrixOffset: { x: 10, y: 10 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Corriger le bug critique en production',
    importance: 'A',
    urgency: 0,
    done: false,
    matrixOffset: { x: 80, y: 40 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Rédiger la documentation technique',
    importance: 'A',
    urgency: 2,
    done: false,
    matrixOffset: { x: 15, y: 15 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Planifier le sprint suivant',
    importance: 'B',
    urgency: 1,
    done: false,
    matrixOffset: { x: 20, y: 10 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Mettre à jour les dépendances',
    importance: 'B',
    urgency: 2,
    done: false,
    matrixOffset: { x: 10, y: 20 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Répondre aux emails en attente',
    importance: 'C',
    urgency: 0,
    done: false,
    matrixOffset: { x: 10, y: 10 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Organiser le team building',
    importance: 'C',
    urgency: 3,
    done: false,
    matrixOffset: { x: 15, y: 15 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Ranger le bureau',
    importance: 'D',
    urgency: 3,
    done: false,
    matrixOffset: { x: 10, y: 10 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Regarder la conférence Angular',
    importance: 'D',
    urgency: 2,
    done: false,
    matrixOffset: { x: 20, y: 10 },
    createdAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: 'Revoir le design de la landing page',
    importance: 'B',
    urgency: 0,
    done: false,
    matrixOffset: { x: 10, y: 10 },
    createdAt: new Date().toISOString(),
  },
];

@Injectable({ providedIn: 'root' })
export class TaskService {
  readonly tasks = storageSignal<Task[]>('eisenhower-tasks', SAMPLE_TASKS);

  readonly activeTasks = computed(() => this.tasks().filter((t) => !t.done));

  readonly doneTasks = computed(() => this.tasks().filter((t) => t.done));

  addTask(data: { title: string; importance: ImportanceLevel; urgency: UrgencyLevel }): void {
    const task: Task = {
      id: crypto.randomUUID(),
      title: data.title,
      importance: data.importance,
      urgency: data.urgency,
      done: false,
      matrixOffset: { x: 10, y: 10 },
      createdAt: new Date().toISOString(),
    };
    this.tasks.set([...this.tasks(), task]);
  }

  toggleDone(id: string): void {
    this.tasks.set(
      this.tasks().map((t) =>
        t.id === id ? { ...t, done: !t.done, matrixOffset: { x: 10, y: 10 } } : t
      )
    );
  }

  updateTask(id: string, changes: Partial<Task>): void {
    this.tasks.set(this.tasks().map((t) => (t.id === id ? { ...t, ...changes } : t)));
  }

  deleteTask(id: string): void {
    this.tasks.set(this.tasks().filter((t) => t.id !== id));
  }

  updateMatrixOffset(id: string, offset: { x: number; y: number }): void {
    this.tasks.set(
      this.tasks().map((t) => (t.id === id ? { ...t, matrixOffset: offset } : t))
    );
  }

  moveToCell(id: string, importance: ImportanceLevel, urgency: UrgencyLevel): void {
    this.tasks.set(
      this.tasks().map((t) =>
        t.id === id
          ? { ...t, importance, urgency, matrixOffset: { x: 10, y: 10 } }
          : t
      )
    );
  }
}
