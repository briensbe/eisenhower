import { Component, EventEmitter, inject, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import {
  Task,
  taskCode,
  IMPORTANCE_LEVELS,
  ImportanceLevel,
  criticalityScore,
} from '../../models/task.model';

@Component({
  selector: 'app-list-view',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="list-container">
      <!-- Search -->
      <div class="search-bar">
        <span class="search-icon">🔍</span>
        <input
          type="text"
          [(ngModel)]="searchQuery"
          placeholder="Rechercher une tâche..."
          class="search-input"
        />
        @if (searchQuery) {
          <button class="clear-search" (click)="searchQuery = ''">×</button>
        }
      </div>

      <!-- Active tasks grouped by importance -->
      @for (group of getGroupedActiveTasks(); track group.importance) {
        <div class="importance-group">
          <div class="group-header">
            <span
              class="group-badge"
              [style.background]="getImportanceBg(group.importance)"
              [style.color]="getImportanceColor(group.importance)"
            >
              {{ group.importance }}
            </span>
            <span class="group-title">{{ getImportanceLabel(group.importance) }}</span>
            <span class="group-count">{{ group.tasks.length }}</span>
          </div>

          @for (task of group.tasks; track task.id) {
            <div class="task-row" [class.editing]="editingId === task.id">
              <!-- Checkbox -->
              <button
                class="checkbox"
                [style.borderColor]="getTaskAccent(task)"
                (click)="toggleDone(task)"
              >
                <span class="check-icon">✓</span>
              </button>

              <!-- Code badge -->
              <span
                class="code-badge"
                [style.background]="getTaskCodeBg(task)"
                [style.color]="getTaskAccent(task)"
              >
                {{ getTaskCode(task) }}
              </span>

              <!-- Title -->
              <span class="task-title">{{ task.title }}</span>

              <!-- Actions -->
              <div class="task-actions">
                <button
                  class="action-btn"
                  title="Modifier"
                  (click)="editTask.emit(task)"
                >
                  ✏️
                </button>
                <button
                  class="action-btn delete-btn"
                  title="Supprimer"
                  (click)="deleteTask(task)"
                >
                  🗑️
                </button>
              </div>
            </div>
          }
        </div>
      }

      @if (getGroupedActiveTasks().length === 0) {
        <div class="empty-state">
          <span class="empty-icon">📋</span>
          <p>Aucune tâche active</p>
          <p class="empty-hint">Cliquez sur "+" pour en créer une</p>
        </div>
      }

      <!-- Done tasks -->
      @if (taskService.doneTasks().length > 0) {
        <div class="done-section">
          <button class="done-toggle" (click)="showDone = !showDone">
            <span class="toggle-chevron" [class.open]="showDone">▶</span>
            <span>Terminées</span>
            <span class="done-count">{{ taskService.doneTasks().length }}</span>
          </button>

          @if (showDone) {
            <div class="done-list">
              @for (task of taskService.doneTasks(); track task.id) {
                <div class="task-row done">
                  <button
                    class="checkbox checked"
                    (click)="toggleDone(task)"
                  >
                    <span class="check-icon">✓</span>
                  </button>
                  <span class="code-badge done-badge">
                    {{ getTaskCode(task) }}
                  </span>
                  <span class="task-title done-title">{{ task.title }}</span>
                  <div class="task-actions">
                    <button
                      class="action-btn delete-btn"
                      title="Supprimer"
                      (click)="deleteTask(task)"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .list-container {
        padding: 16px;
        max-width: 900px;
        margin: 0 auto;
      }

      /* ── Search ── */
      .search-bar {
        position: relative;
        margin-bottom: 20px;
      }

      .search-icon {
        position: absolute;
        left: 14px;
        top: 50%;
        transform: translateY(-50%);
        font-size: 14px;
        opacity: 0.5;
      }

      .search-input {
        width: 100%;
        padding: 12px 14px 12px 40px;
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.04);
        color: #e2e8f0;
        font-size: 14px;
      }

      .search-input:focus {
        border-color: #6366f1;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }

      .clear-search {
        position: absolute;
        right: 12px;
        top: 50%;
        transform: translateY(-50%);
        background: rgba(255, 255, 255, 0.1);
        color: #94a3b8;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
      }

      .clear-search:hover {
        background: rgba(255, 255, 255, 0.15);
        color: #e2e8f0;
      }

      /* ── Groups ── */
      .importance-group {
        margin-bottom: 20px;
      }

      .group-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 0;
        margin-bottom: 4px;
      }

      .group-badge {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 14px;
      }

      .group-title {
        font-weight: 600;
        color: #e2e8f0;
        font-size: 14px;
      }

      .group-count {
        font-size: 12px;
        color: #64748b;
        background: rgba(255, 255, 255, 0.04);
        padding: 2px 8px;
        border-radius: 10px;
      }

      /* ── Task rows ── */
      .task-row {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 12px 16px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid rgba(255, 255, 255, 0.04);
        margin-bottom: 4px;
        transition: all 0.15s ease;
      }

      .task-row:hover {
        background: rgba(255, 255, 255, 0.05);
        border-color: rgba(255, 255, 255, 0.08);
      }

      .task-row.done {
        opacity: 0.5;
      }

      /* ── Checkbox ── */
      .checkbox {
        width: 22px;
        height: 22px;
        min-width: 22px;
        border-radius: 6px;
        border: 2px solid rgba(255, 255, 255, 0.15);
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        padding: 0;
      }

      .checkbox .check-icon {
        opacity: 0;
        color: white;
        font-size: 12px;
        transition: opacity 0.15s ease;
      }

      .checkbox:hover {
        background: rgba(255, 255, 255, 0.06);
      }

      .checkbox:hover .check-icon {
        opacity: 0.4;
      }

      .checkbox.checked {
        background: #22c55e !important;
        border-color: #22c55e !important;
      }

      .checkbox.checked .check-icon {
        opacity: 1;
      }

      /* ── Code badge ── */
      .code-badge {
        padding: 3px 8px;
        border-radius: 6px;
        font-weight: 700;
        font-size: 11px;
        font-family: 'JetBrains Mono', monospace;
        letter-spacing: 0.02em;
        flex-shrink: 0;
      }

      .done-badge {
        background: rgba(255, 255, 255, 0.04) !important;
        color: #64748b !important;
      }

      /* ── Title ── */
      .task-title {
        flex: 1;
        color: #cbd5e1;
        font-size: 14px;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .done-title {
        text-decoration: line-through;
        color: #475569;
      }

      /* ── Actions ── */
      .task-actions {
        display: flex;
        gap: 4px;
        opacity: 0;
        transition: opacity 0.15s ease;
      }

      .task-row:hover .task-actions {
        opacity: 1;
      }

      .action-btn {
        width: 30px;
        height: 30px;
        border-radius: 6px;
        background: transparent;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 13px;
        padding: 0;
      }

      .action-btn:hover {
        background: rgba(255, 255, 255, 0.06);
      }

      .delete-btn:hover {
        background: rgba(239, 68, 68, 0.15);
      }

      /* ── Done section ── */
      .done-section {
        margin-top: 28px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
        padding-top: 16px;
      }

      .done-toggle {
        display: flex;
        align-items: center;
        gap: 10px;
        background: transparent;
        color: #64748b;
        font-weight: 500;
        font-size: 13px;
        padding: 8px 0;
        width: 100%;
        text-align: left;
      }

      .done-toggle:hover {
        color: #94a3b8;
      }

      .toggle-chevron {
        font-size: 10px;
        transition: transform 0.2s ease;
        display: inline-block;
      }

      .toggle-chevron.open {
        transform: rotate(90deg);
      }

      .done-count {
        font-size: 12px;
        background: rgba(255, 255, 255, 0.04);
        padding: 2px 8px;
        border-radius: 10px;
      }

      .done-list {
        margin-top: 8px;
      }

      /* ── Empty state ── */
      .empty-state {
        text-align: center;
        padding: 60px 20px;
        color: #475569;
      }

      .empty-icon {
        font-size: 48px;
        display: block;
        margin-bottom: 16px;
      }

      .empty-state p {
        margin-bottom: 4px;
      }

      .empty-hint {
        font-size: 13px;
        color: #374151;
      }
    `,
  ],
})
export class ListViewComponent {
  readonly taskService = inject(TaskService);

  @Output() editTask = new EventEmitter<Task>();

  searchQuery = '';
  showDone = false;
  editingId: string | null = null;

  getTaskCode(task: Task): string {
    return taskCode(task);
  }

  getGroupedActiveTasks(): { importance: ImportanceLevel; tasks: Task[] }[] {
    const active = this.taskService.activeTasks();
    const filtered = this.searchQuery
      ? active.filter(
          (t) =>
            t.title.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
            taskCode(t).toLowerCase().includes(this.searchQuery.toLowerCase())
        )
      : active;

    // Sort by importance (A first), then by urgency (0 first)
    const sorted = [...filtered].sort((a, b) => {
      const impDiff =
        IMPORTANCE_LEVELS.indexOf(a.importance) - IMPORTANCE_LEVELS.indexOf(b.importance);
      if (impDiff !== 0) return impDiff;
      return a.urgency - b.urgency;
    });

    // Group by importance
    const groups: { importance: ImportanceLevel; tasks: Task[] }[] = [];
    for (const imp of IMPORTANCE_LEVELS) {
      const tasks = sorted.filter((t) => t.importance === imp);
      if (tasks.length > 0) {
        groups.push({ importance: imp, tasks });
      }
    }
    return groups;
  }

  toggleDone(task: Task): void {
    this.taskService.toggleDone(task.id);
  }

  deleteTask(task: Task): void {
    this.taskService.deleteTask(task.id);
  }

  getImportanceLabel(imp: ImportanceLevel): string {
    const labels: Record<ImportanceLevel, string> = {
      A: 'Critique',
      B: 'Important',
      C: 'Modéré',
      D: 'Faible',
    };
    return labels[imp];
  }

  getImportanceColor(imp: ImportanceLevel): string {
    const colors: Record<ImportanceLevel, string> = {
      A: '#fca5a5',
      B: '#fdba74',
      C: '#fde047',
      D: '#86efac',
    };
    return colors[imp];
  }

  getImportanceBg(imp: ImportanceLevel): string {
    const colors: Record<ImportanceLevel, string> = {
      A: 'rgba(239, 68, 68, 0.15)',
      B: 'rgba(249, 115, 22, 0.15)',
      C: 'rgba(234, 179, 8, 0.15)',
      D: 'rgba(34, 197, 94, 0.15)',
    };
    return colors[imp];
  }

  getTaskAccent(task: Task): string {
    const score = criticalityScore(task.importance, task.urgency);
    const colors: Record<number, string> = {
      0: '#ef4444',
      1: '#f97316',
      2: '#f59e0b',
      3: '#eab308',
      4: '#84cc16',
      5: '#22c55e',
      6: '#64748b',
    };
    return colors[score] || colors[6];
  }

  getTaskCodeBg(task: Task): string {
    const score = criticalityScore(task.importance, task.urgency);
    const bgs: Record<number, string> = {
      0: 'rgba(239, 68, 68, 0.12)',
      1: 'rgba(249, 115, 22, 0.10)',
      2: 'rgba(245, 158, 11, 0.08)',
      3: 'rgba(234, 179, 8, 0.07)',
      4: 'rgba(132, 204, 22, 0.06)',
      5: 'rgba(34, 197, 94, 0.05)',
      6: 'rgba(100, 116, 139, 0.06)',
    };
    return bgs[score] || bgs[6];
  }
}
