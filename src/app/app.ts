import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatrixViewComponent } from '../components/matrix-view/matrix-view.component';
import { ListViewComponent } from '../components/list-view/list-view.component';
import { TaskModalComponent, TaskFormData } from '../components/task-modal/task-modal.component';
import { TaskService } from '../services/task.service';
import { Task } from '../models/task.model';
import { storageSignal } from '../utils/storage-signal';

type ViewMode = 'matrix' | 'list';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, MatrixViewComponent, ListViewComponent, TaskModalComponent],
  template: `
    <div class="app-shell">
      <!-- Header -->
      <header class="app-header">
        <div class="header-left">
          <div class="logo">
            <span class="logo-icon">⚡</span>
            <h1 class="logo-title">Eisenhower</h1>
          </div>
          <span class="subtitle">Matrice de priorisation</span>
        </div>

        <div class="header-center">
          <div class="view-toggle">
            <button
              class="toggle-btn"
              [class.active]="activeView() === 'matrix'"
              (click)="activeView.set('matrix')"
            >
              <span class="toggle-icon">▦</span>
              <span class="toggle-label">Matrice</span>
            </button>
            <button
              class="toggle-btn"
              [class.active]="activeView() === 'list'"
              (click)="activeView.set('list')"
            >
              <span class="toggle-icon">☰</span>
              <span class="toggle-label">Liste</span>
            </button>
          </div>
        </div>

        <div class="header-right">
          <div class="stats">
            <span class="stat">
              <span class="stat-value">{{ taskService.activeTasks().length }}</span>
              <span class="stat-label">actives</span>
            </span>
            <span class="stat-divider"></span>
            <span class="stat">
              <span class="stat-value">{{ taskService.doneTasks().length }}</span>
              <span class="stat-label">terminées</span>
            </span>
          </div>
          <button class="btn btn-primary add-btn" (click)="showModal = true">
            <span class="add-icon">+</span>
            <span class="add-label">Nouvelle tâche</span>
          </button>
        </div>
      </header>

      <!-- Content -->
      <main class="app-content">
        @if (activeView() === 'matrix') {
          <app-matrix-view />
        } @else {
          <app-list-view (editTask)="onEditTask($event)" />
        }
      </main>

      <!-- Modal -->
      @if (showModal) {
        <app-task-modal
          [editTask]="editingTask"
          (close)="closeModal()"
          (save)="onSaveTask($event)"
        />
      }
    </div>
  `,
  styles: [
    `
      .app-shell {
        display: flex;
        flex-direction: column;
        min-height: 100vh;
      }

      /* ═══════════════════════════════
         Header
         ═══════════════════════════════ */
      .app-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 24px;
        background: rgba(15, 23, 42, 0.9);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        position: sticky;
        top: 0;
        z-index: 100;
      }

      .header-left {
        display: flex;
        align-items: center;
        gap: 16px;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .logo-icon {
        font-size: 24px;
      }

      .logo-title {
        font-size: 20px;
        font-weight: 700;
        background: linear-gradient(135deg, #6366f1, #a78bfa);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .subtitle {
        font-size: 13px;
        color: #475569;
        border-left: 1px solid rgba(255, 255, 255, 0.08);
        padding-left: 16px;
      }

      /* ── View toggle ── */
      .header-center {
        display: flex;
        align-items: center;
      }

      .view-toggle {
        display: flex;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid rgba(255, 255, 255, 0.06);
        border-radius: 10px;
        padding: 3px;
        gap: 2px;
      }

      .toggle-btn {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 16px;
        border-radius: 8px;
        background: transparent;
        color: #64748b;
        font-weight: 500;
        font-size: 13px;
        transition: all 0.2s ease;
      }

      .toggle-btn:hover {
        color: #94a3b8;
      }

      .toggle-btn.active {
        background: rgba(99, 102, 241, 0.15);
        color: #a5b4fc;
      }

      .toggle-icon {
        font-size: 16px;
      }

      /* ── Right section ── */
      .header-right {
        display: flex;
        align-items: center;
        gap: 20px;
      }

      .stats {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .stat {
        display: flex;
        align-items: baseline;
        gap: 4px;
      }

      .stat-value {
        font-weight: 700;
        font-size: 18px;
        color: #e2e8f0;
      }

      .stat-label {
        font-size: 12px;
        color: #64748b;
      }

      .stat-divider {
        width: 1px;
        height: 20px;
        background: rgba(255, 255, 255, 0.08);
      }

      .add-btn {
        padding: 10px 20px;
      }

      .add-icon {
        font-size: 18px;
        font-weight: 300;
      }

      /* ═══════════════════════════════
         Content
         ═══════════════════════════════ */
      .app-content {
        flex: 1;
        display: flex;
        flex-direction: column;
      }

      /* ═══════════════════════════════
         Responsive
         ═══════════════════════════════ */
      @media (max-width: 768px) {
        .app-header {
          flex-wrap: wrap;
          gap: 12px;
        }

        .subtitle,
        .stats {
          display: none;
        }

        .toggle-label {
          display: none;
        }

        .add-label {
          display: none;
        }
      }
    `,
  ],
})
export class App {
  readonly taskService = inject(TaskService);
  readonly activeView = storageSignal<ViewMode>('eisenhower-view', 'matrix');

  showModal = false;
  editingTask: Task | null = null;

  onEditTask(task: Task): void {
    this.editingTask = task;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.editingTask = null;
  }

  onSaveTask(data: TaskFormData): void {
    if (this.editingTask) {
      this.taskService.updateTask(this.editingTask.id, {
        title: data.title,
        importance: data.importance,
        urgency: data.urgency,
      });
    } else {
      this.taskService.addTask(data);
    }
    this.closeModal();
  }
}
